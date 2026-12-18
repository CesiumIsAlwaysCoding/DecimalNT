import Decimal from "break_infinity.js";
import { Notation } from "../notation";

const LOG10_2 = Math.log10(2);
const EXPONENT_2_1024 = 1024 * LOG10_2; // ~308.25471555991675

export class DecimalNotation extends Notation {
  public get name(): string {
    return "Decimal";
  }

  public formatDecimal(value: Decimal, places: number, placesUnder1000: number): string {
    if (value.eq(0)) {
      return `${(0).toFixed(placesUnder1000)}d`;
    }

    const sign = value.sign() < 0 ? "-" : "";
    const absVal = value.abs();
    const log10Abs = absVal.log10();

    // Linear regime: absVal <= 2^1024 -> d = absVal / 2^1024
    if (log10Abs <= EXPONENT_2_1024) {
      const shiftedExp = absVal.exponent - EXPONENT_2_1024;
      const d = absVal.mantissa * Math.pow(10, shiftedExp);
      return `${sign}${this.formatDecimalCoefficient(d, places, placesUnder1000)}d`;
    }

    // Logarithmic regime: absVal > 2^1024 -> d = log10(absVal) / log10(2^1024)
    const d = log10Abs / EXPONENT_2_1024;
    return `${sign}${this.formatDecimalCoefficient(d, places, placesUnder1000)}d`;
  }

  private formatDecimalCoefficient(num: number, places: number, placesUnder1000: number): string {
    if (num === 0) {
      return (0).toFixed(placesUnder1000);
    }
    if (num >= 0.001 && num < 1000) {
      const activePlaces = num >= 1 ? placesUnder1000 : places;
      return num.toFixed(activePlaces);
    }
    return num.toExponential(places);
  }
}