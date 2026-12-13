declare module "lunar-javascript" {
  export const Solar: {
    fromYmd(
      y: number,
      m: number,
      d: number,
    ): {
      getLunar(): {
        getYearZhiIndex(): number;
        getMonth(): number;
        getDay(): number;
        toString(): string;
      };
    };
  };
}
