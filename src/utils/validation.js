export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateStrongPassword = (password) => {
  const minLength = 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  if (!password || password.length < minLength) {
    return { valid: false, message: `Password must be at least ${minLength} characters` };
  }
  if (!hasUppercase) {
    return { valid: false, message: 'Password must include at least one uppercase letter' };
  }
  if (!hasLowercase) {
    return { valid: false, message: 'Password must include at least one lowercase letter' };
  }
  if (!hasDigit) {
    return { valid: false, message: 'Password must include at least one number' };
  }
  if (!hasSpecial) {
    return { valid: false, message: 'Password must include at least one special character' };
  }

  return { valid: true, message: '' };
};

export const validateOtpSixDigits = (otp) => {
  return /^\d{6}$/.test(otp || '');
};


