const Colors = {
  base: {
    // ── Backgrounds ───────────────────────────────────────────────────────
    bgPrimary: '#0A1628',
    bgGradientEnd: '#1A2F5E',
    bgCard: 'rgba(255,255,255,0.03)',
    bgSearchBar: 'rgba(255,255,255,0.07)',
    bgSearchBarBorder: 'rgba(255,255,255,0.09)',
    bgInfoCard: 'rgba(255,255,255,0.04)',

    // ── Accent ────────────────────────────────────────────────────────────
    accent: '#2D7EF8',
    accentGradientStart: '#3D8EF8',
    accentGradientEnd: '#1A6FE8',
    accentDim: 'rgba(45,126,248,0.12)',
    accentDimBorder: 'rgba(45,126,248,0.31)',

    // ── Borders & separators ──────────────────────────────────────────────
    cardBorder: 'rgba(255,255,255,0.10)',
    separator: 'rgba(255,255,255,0.05)',

    // ── Text & icons ──────────────────────────────────────────────────────
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255,255,255,0.60)',
    textMuted: 'rgba(255,255,255,0.31)',
    iconMuted: 'rgba(255,255,255,0.38)',
    badgeEmpty: 'rgba(255,255,255,0.08)',

    // ── Product icon colors ───────────────────────────────────────────────
    iconSavings: '#2D7EF8',
    iconCredit: '#9B59B6',
    iconLoan: '#27AE60',
    iconInsurance: '#E8A030',
  },

  alerts: {
    error: '#E74446',
    warning: '#FF8740',
    check: '#4eaf0d',
  },

  semantic: {
    text: {
      primaryDark: '#1C1C1E',
      primaryLight: '#FFFFFF',
    },
  },
};

// bank alias for backwards compatibility — prefer Colors.base in new code
(Colors as typeof Colors & { bank: typeof Colors.base }).bank = Colors.base;

export default Colors;
