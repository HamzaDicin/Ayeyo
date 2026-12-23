/** Design tokens. The style guide (docs/STYLE_GUIDE.md) explains them; scenes must use these names, not raw values. */
export const color = {
  amber: 0xe8851c, plum: 0x7a2e5d, saffron: 0xe9a23b, coral: 0xde5239, teal: 0x1f6f78, cream: 0xfff3db, ink: 0x3a1f33,
  fire: 0xffa94d, white: 0xffffff,
  night: { near: 0xe2cfcf, mid: 0xb9b3d6, far: 0x8c97cf },
} as const;
export const css = { cream: '#FFF3DB', ink: '#3A1F33' } as const;
export const font = { title: 'Grandstander', body: 'Andika' } as const;
/** 720 units is the full screen height. On the smallest phones (360 dp high) 1 dp = 2 units, so 112 units = 56 dp. */
export const size = { minTouch: 112, button: 116, edge: 24 } as const;
export const motion = { press: 80, mood: 0.07, titleIn: 500, titleHold: 1800 } as const;
