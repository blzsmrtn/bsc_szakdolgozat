export interface ValidationErrors {
  fullname?: string;
  neptunCode?: string;
  email?: string;
  password?: string;
}

export function validateInputs({
  fullname,
  neptunCode,
  email,
  password,
}: Partial<{
  fullname?: string;
  neptunCode?: string;
  email: string;
  password: string;
}>): ValidationErrors {
  const errors: ValidationErrors = {};

  if (email !== undefined) {
    const trimmed = email.trim();
    if (!trimmed) {
      errors.email = "Kötelező mező!";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      errors.email = "Helytelen email formátum!";
    }
  }

  if (password !== undefined) {
    const trimmed = password.trim();
    if (!trimmed) {
      errors.password = "Kötelező mező!";
    } else if (trimmed.length < 6) {
      errors.password = "A jelszónak legalább 6 karakter hosszúnak kell lennie!";
    } else if (!/[A-Z]/.test(trimmed)) {
      errors.password = "A jelszónak legalább egy nagybetűt kell tartalmaznia!";
    } else if (!/[\d]/.test(trimmed)) {
      errors.password = "A jelszónak legalább egy számot kell tartalmaznia!";
    } else if (!/[!@#$%^&*]/.test(trimmed)) {
      errors.password = "A jelszónak legalább egy speciális karaktert kell tartalmaznia!";
    }
  }

  if (fullname !== undefined) {
    const trimmed = fullname.trim();
    if (!trimmed) {
      errors.fullname = "Kötelező mező!";
    } else if (trimmed.length < 3) {
      errors.fullname = "A névnek legalább 3 karakter hosszúnak kell lennie!";
    }
  }

  if (neptunCode !== undefined) {
    const trimmed = neptunCode.trim().toUpperCase();
    if (!trimmed) {
      errors.neptunCode = "Kötelező mező!";
    } else if (trimmed.length !== 6) {
      errors.neptunCode = "A Neptun kódnak 6 karakter hosszúnak kell lennie!";
    } else if (!/^[A-Z0-9]{6}$/.test(trimmed)) {
      errors.neptunCode = "A Neptun kód csak betűkből és számokból állhat!";
    }
  }

  return errors;
}
