/**
 * Conventional Commits, checked at commit time.
 *
 * CLAUDE.md already required this shape; until now nothing enforced it, so the
 * rule held only as long as whoever was committing remembered it.
 *
 * Merge commits need no exemption here. commitlint's default ignores match
 * merge messages with the `m` flag, so `Merge branch 'x'` followed by the body
 * this repository writes on every `--no-ff` merge is already skipped.
 */
export default {
  extends: ['@commitlint/config-conventional'],

  rules: {
    // CLAUDE.md: subject under 72 characters. config-conventional allows 100.
    'header-max-length': [2, 'always', 72],

    // config-conventional's list minus `style`. Formatting is Prettier's job
    // and runs in the pre-commit hook, so a `style:` commit would mean someone
    // hand-formatted around it — worth a rejection rather than a rubber stamp.
    'type-enum': [
      2,
      'always',
      ['build', 'chore', 'ci', 'docs', 'feat', 'fix', 'perf', 'refactor', 'revert', 'test'],
    ],
  },
};
