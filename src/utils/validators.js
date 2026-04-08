const getCollegeEmailSuffix = () => `@${(process.env.COLLEGE_EMAIL_DOMAIN || "college.edu").toLowerCase()}`;

const isCollegeEmail = (email) => email.toLowerCase().endsWith(getCollegeEmailSuffix());

module.exports = {
  getCollegeEmailSuffix,
  isCollegeEmail
};
