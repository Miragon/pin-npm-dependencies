'use strict';

class PinReport {
  #lines = [];
  #unpinnedCount = 0;
  #unreadableCount = 0;
  #fileCount = 0;
  #inputError = null;

  static failedInput(message) {
    const report = new PinReport();
    report.#inputError = message;
    return report;
  }

  static #escapeMessage(text) {
    return text.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
  }

  static #escapeProperty(text) {
    return PinReport.#escapeMessage(text).replaceAll(':', '%3A').replaceAll(',', '%2C');
  }

  static #onOneLine(text) {
    return text.replace(/[\r\n]/g, ' ');
  }

  addWarning(message) {
    this.#lines.push(`::warning::${PinReport.#escapeMessage(message)}`);
  }

  addFile(relativePath, violations) {
    this.#startFile(relativePath);
    for (const { name, version, reason, suggestion } of violations) {
      this.#addFileError(relativePath, `${name}: "${version}" — ${reason}; ${suggestion}`);
    }
    this.#unpinnedCount += violations.length;
    if (!violations.length) this.#lines.push(`  ✓ ${PinReport.#onOneLine(relativePath)}`);
  }

  addUnreadableFile(relativePath, message) {
    this.#startFile(relativePath);
    this.#addFileError(relativePath, `Could not parse package.json: ${message}`);
    this.#unreadableCount++;
  }

  get exitCode() {
    return this.#inputError || this.#hasFailures() ? 1 : 0;
  }

  toLines() {
    if (this.#inputError) return [`::error::${PinReport.#escapeMessage(this.#inputError)}`];
    if (this.#fileCount === 0) return [...this.#lines, '::warning::No package.json files found.'];
    return [...this.#lines, this.#summary()];
  }

  #startFile(relativePath) {
    this.#fileCount++;
    this.#lines.push(`Checking "${PinReport.#onOneLine(relativePath)}" for pinned versions...`);
  }

  #addFileError(relativePath, message) {
    this.#lines.push(`::error file=${PinReport.#escapeProperty(relativePath)}::${PinReport.#escapeMessage(message)}`);
  }

  #hasFailures() {
    return this.#unpinnedCount + this.#unreadableCount > 0;
  }

  #summary() {
    if (!this.#hasFailures()) return `\n✓ All dependencies across ${this.#fileCount} file(s) are pinned.`;
    const failures = [];
    if (this.#unpinnedCount) failures.push(`${this.#unpinnedCount} unpinned version(s)`);
    if (this.#unreadableCount) failures.push(`${this.#unreadableCount} unreadable file(s)`);
    return `\n${failures.join(', ')} found. Use exact versions (e.g. "1.2.3" not "^1.2.3").`;
  }
}

module.exports = { PinReport };
