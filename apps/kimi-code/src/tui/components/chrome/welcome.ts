/**
 * Welcome panel shown at the top of the TUI.
 * Renders a round-bordered box with custom art logo, session, model, and version.
 */

import type { Component } from '@moonshot-ai/pi-tui';
import { truncateToWidth, visibleWidth } from '@moonshot-ai/pi-tui';
import chalk from 'chalk';
import * as os from 'node:os';

import { effectiveModelAlias } from '@moonshot-ai/kimi-code-sdk';

import type { AppState } from '#/tui/types';
import { currentTheme } from '#/tui/theme';

/** Custom Braille-pattern art logo */
const ASCII_ART = [
  '⣇⣿⠘⣿⣿⣿⡿⡿⣟⣟⢟⢟⢝⠵⡝⣿⡿⢂⣼⣿⣷⣌⠩⡫⡻⣝⠹⢿⣿⣷',
  '⡆⣿⣆⠱⣝⡵⣝⢅⠙⣿⢕⢕⢕⢕⢝⣥⢒⠅⣿⣿⣿⡿⣳⣌⠪⡪⣡⢑⢝⣇',
  '⡆⣿⣿⣦⠹⣳⣳⣕⢅⠈⢗⢕⢕⢕⢕⢕⢈⢆⠟⠋⠉⠁⠉⠉⠁⠈⠼⢐⢕⢽',
  '⡗⢰⣶⣶⣦⣝⢝⢕⢕⠅⡆⢕⢕⢕⢕⢕⣴⠏⣠⡶⠛⡉⡉⡛⢶⣦⡀⠐⣕⢕',
  '⡝⡄⢻⢟⣿⣿⣷⣕⣕⣅⣿⣔⣕⣵⣵⣿⣿⢠⣿⢠⣮⡈⣌⠨⠅⠹⣷⡀⢱⢕',
  '⡝⡵⠟⠈⢀⣀⣀⡀⠉⢿⣿⣿⣿⣿⣿⣿⣿⣼⣿⢈⡋⠴⢿⡟⣡⡇⣿⡇⡀⢕',
  '⡝⠁⣠⣾⠟⡉⡉⡉⠻⣦⣻⣿⣿⣿⣿⣿⣿⣿⣿⣧⠸⣿⣦⣥⣿⡇⡿⣰⢗⢄',
  '⠁⢰⣿⡏⣴⣌⠈⣌⠡⠈⢻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣬⣉⣉⣁⣄⢖⢕⢕⢕',
  '⡀⢻⣿⡇⢙⠁⠴⢿⡟⣡⡆⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷⣵⣵⣿',
  '⡻⣄⣻⣿⣌⠘⢿⣷⣥⣿⠇⣿⣿⣿⣿⣿⣿⠛⠻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿',
  '⣷⢄⠻⣿⣟⠿⠦⠍⠉⣡⣾⣿⣿⣿⣿⣿⣿⢸⣿⣦⠙⣿⣿⣿⣿⣿⣿⣿⣿⠟',
  '⡕⡑⣑⣈⣻⢗⢟⢞⢝⣻⣿⣿⣿⣿⣿⣿⣿⠸⣿⠿⠃⣿⣿⣿⣿⣿⣿⡿⠁⣠',
  '⡝⡵⡈⢟⢕⢕⢕⢕⣵⣿⣿⣿⣿⣿⣿⣿⣿⣿⣶⣶⣿⣿⣿⣿⣿⠿⠋⣀⣈⠙',
  '⡝⡵⡕⡀⠑⠳⠿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠿⠛⢉⡠⡲⡫⡪⡪⡣',
];

export class WelcomeComponent implements Component {
  private state: AppState;
  private sysInfo: {
    hostname: string;
    cpu: string;
    memory: string;
    kernel: string;
    shell: string;
    node: string;
  };

  constructor(state: AppState) {
    this.state = state;
    const cpus = os.cpus();
    const cpuModel = cpus.length > 0 ? (cpus[0]?.model ?? 'unknown').replace(/\s+/g, ' ').trim() : 'unknown';
    const totalMemGB = Math.round(os.totalmem() / 1024 ** 3);
    this.sysInfo = {
      hostname: os.hostname(),
      cpu: cpuModel.length > 40 ? cpuModel.slice(0, 37) + '…' : cpuModel,
      memory: `${totalMemGB} GB`,
      kernel: `${process.platform} ${os.release()}`,
      shell: process.env['SHELL'] ?? process.env['COMSPEC']?.split('\\').pop() ?? 'unknown',
      node: process.version,
    };
  }

  invalidate(): void {}

  render(width: number): string[] {
    const safeWidth = Math.max(0, width);
    const primary = (s: string): string => chalk.hex(currentTheme.palette.primary)(s);
    const isLoggedOut = !this.state.model;
    const activeModel = this.state.availableModels[this.state.model];
    const effectiveActiveModel =
      activeModel === undefined ? undefined : effectiveModelAlias(activeModel);

    // Narrow terminal: simple text-only fallback
    if (safeWidth < 24) {
      const title = chalk.bold.hex(currentTheme.palette.primary)('Welcome to Kimi Code!');
      const prompt = isLoggedOut
        ? chalk.hex(currentTheme.palette.warning)('Run /login or /provider to get started.')
        : chalk.hex(currentTheme.palette.textDim)('Send /help for help information.');
      const model = isLoggedOut
        ? chalk.hex(currentTheme.palette.warning)('not set, run /login or /provider')
        : (effectiveActiveModel?.displayName ?? effectiveActiveModel?.model ?? this.state.model);
      return ['', title, prompt, `Model: ${model}`].map((line) =>
        truncateToWidth(line, safeWidth, '…'),
      );
    }

    const innerWidth = Math.max(1, safeWidth - 4);
    const pad = '  ';
    const dim = chalk.hex(currentTheme.palette.textDim);
    const boldHex = (hex: string) => chalk.bold.hex(hex);
    const infoLabel = (color: string, text: string) => boldHex(color)(text);

    // Logo + side-by-side text.
    const artRawMaxWidth = Math.max(...ASCII_ART.map((row) => visibleWidth(row)));
    const gap = '  ';
    const textWidth = Math.max(4, innerWidth - artRawMaxWidth - gap.length);

    // Right-side text rows — stack welcome, help, and info next to the art.
    const modelValue = isLoggedOut
      ? chalk.hex(currentTheme.palette.warning)('not set, run /login or /provider')
      : (effectiveActiveModel?.displayName ?? effectiveActiveModel?.model ?? this.state.model);

    const p = currentTheme.palette;

    const rightTextLines: string[] = [
      truncateToWidth(
        chalk.bold.hex(p.primary)('Welcome to Kimi Code!'),
        textWidth,
        '…',
      ),
      truncateToWidth(
        dim(
          isLoggedOut
            ? 'Run /login or /provider to get started.'
            : 'Send /help for help information.',
        ),
        textWidth,
        '…',
      ),
      '',
      infoLabel(p.accent, 'Directory: ') + this.state.workDir,
      infoLabel(p.text, 'Session:   ') + this.state.sessionId,
      infoLabel(p.primary, 'Model:     ') + modelValue,
      infoLabel(p.textDim, 'Version:   ') + this.state.version,
      infoLabel(p.success, 'Machine:   ') + this.sysInfo.hostname,
      infoLabel(p.accent, 'CPU:       ') + this.sysInfo.cpu,
      infoLabel(p.warning, 'Memory:    ') + this.sysInfo.memory,
      infoLabel(p.shellMode, 'Kernel:    ') + this.sysInfo.kernel,
      infoLabel(p.roleUser, 'Shell:     ') + this.sysInfo.shell,
      infoLabel(p.success, 'Node:      ') + this.sysInfo.node,
    ];

    if (this.state.mcpServersSummary) {
      rightTextLines.push(
        infoLabel(p.primary, 'MCP:       ') + this.state.mcpServersSummary,
      );
    }

    // Build side-by-side rows. Art fills the left, text fills the right.
    // Extra art rows without corresponding text get blank right side.
    const headerLines: string[] = ASCII_ART.map((artLine, i) => {
      const left = primary(artLine.padEnd(artRawMaxWidth));
      const right = truncateToWidth(rightTextLines[i] ?? '', textWidth, '…');
      return left + gap + right;
    });

    const contentLines: string[] = [
      ...headerLines,
      '',
    ];

    const lines: string[] = [
      '',
      primary('╭' + '─'.repeat(safeWidth - 2) + '╮'),
      primary('│') + ' '.repeat(safeWidth - 2) + primary('│'),
    ];

    for (const content of contentLines) {
      const truncated = truncateToWidth(content, innerWidth, '…');
      const vis = visibleWidth(truncated);
      const rightPad = Math.max(0, innerWidth - vis);
      lines.push(primary('│') + pad + truncated + ' '.repeat(rightPad) + primary('│'));
    }

    lines.push(primary('│') + ' '.repeat(safeWidth - 2) + primary('│'));
    lines.push(primary('╰' + '─'.repeat(safeWidth - 2) + '╯'));
    lines.push('');

    return lines.map((line) => truncateToWidth(line, safeWidth, '…'));
  }
}
