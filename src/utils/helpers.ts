import Decimal, { type DecimalSource } from "break_infinity.js";
import type { NotationMode } from "../types/game";

const numeric = (num: Decimal): string => {
	const ext = (index: number) => {
		const basic = [
			"",
			"Million",
			"Billion",
			"Trillion",
			"Quadrillion",
			"Quintillion",
			"Sextillion",
			"Septillion",
			"Octillion",
			"Nonillion",
		];
		const prefix = [
			"",
			"Un",
			"Duo",
			"Tre",
			"Quattuor",
			"Quin",
			"Sex",
			"Septen",
			"Octo",
			"Novem",
		];
		const suffix = [
			"",
			"Decillion",
			"Vigintillion",
			"Trigintillion",
			"Quadragintillion",
			"Quinquagintillion",
			"Sexuagintillion",
			"Septuagintillion",
			"Octogintillion",
			"Nonagintillion",
			"Centillion",
		];

		if (index < 10) return basic[index];
		const result = `${prefix[index % 10]}${suffix[Math.floor(index / 10)]}`;
		return result.charAt(0).toUpperCase() + result.slice(1).toLowerCase();
	};
	if (num.lt(1e6)) return num.toFixed(0);

	const { groupIndex, mantissa } = getGroupedParts(num);
	if (groupIndex > 110) return scientific(num);
	return `${mantissa.toFixed(2)} ${ext(groupIndex - 1)}`;
};

const standard = (num: Decimal): string => {
	const ext = (index: number) => {
		const basic = ["K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No"];
		const prefix = ["", "U", "D", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No"];
		const suffix = ["", "Dc", "Vi", "Tg", "Qd", "Qi", "Sx", "Sp", "Oc", "No", "Ce"];
		if (index < 10) return basic[index];
		return `${prefix[index % 10]}${suffix[Math.floor(index / 10)]}`;
	};
	if (num.lt(1e3)) return num.toFixed(0);

	const { groupIndex, mantissa } = getGroupedParts(num);
	if (groupIndex > 100) return scientific(num);
	return `${mantissa.toFixed(2)} ${ext(groupIndex - 1)}`;
};

const getGroupedParts = (
	num: Decimal,
): { groupIndex: number; mantissa: number } => {
	const groupIndex = Math.floor(Math.floor(num.log10()) / 3);
	return {
		groupIndex,
		mantissa: getMantissa(num, groupIndex * 3),
	};
};

const getMantissa = (num: Decimal, exponent: number): number =>
	num.div(Decimal.pow10(exponent)).toNumber();

const scientific = (num: Decimal): string => {
	if (num.lt(1e3)) return num.toFixed(0);
	const exponent = Math.floor(num.log10());
	return `${getMantissa(num, exponent).toFixed(2)}e${exponent}`;
};

const engineering = (num: Decimal): string => {
	if (num.lt(1e3)) return num.toFixed(0);
	const digits = Math.floor(num.log10());
	const exponent = Math.floor(digits / 3) * 3;
	return `${getMantissa(num, exponent).toFixed(2)}e${exponent}`;
};

export const notation = (
	value: DecimalSource,
	notationType: NotationMode,
): string => {
	const num = new Decimal(value);
	switch (notationType) {
		case 0:
			return standard(num);
		case 1:
			return scientific(num);
		case 2:
			return engineering(num);
		case 3:
			return numeric(num);
		default:
			return scientific(num);
	}
};
