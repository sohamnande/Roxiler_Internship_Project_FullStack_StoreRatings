function isValidPassword(password) {
  const uppercaseRegex = /[A-Z]/;
  const specialCharRegex = /[!@#$%^&*(),.?":{}|<>]/;
  return uppercaseRegex.test(password) && specialCharRegex.test(password);
}

module.exports = isValidPassword;
