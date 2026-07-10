export function isPhone(phone: string): boolean {
  return /^1[3-9]\d{9}$/.test(phone)
}

export function isEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isIdCard(idCard: string): boolean {
  return /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/.test(idCard)
}

export function isPositiveNumber(num: string | number): boolean {
  const n = Number(num)
  return !isNaN(n) && n > 0
}

export function validateRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max
}
