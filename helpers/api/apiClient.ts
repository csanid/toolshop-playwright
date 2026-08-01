export const API_BASE_URL = process.env.API_BASE_URL ?? 'http://localhost:8091';

// These are the default seed accounts provided by the public practice-software-testing repository, so they're inlined
// here to keep the suite runnable out of the box. In a real project these credentials would come from environment
// variables or a secrets manager, and would never be committed.
export const ADMIN_CREDENTIALS = {
  email: 'admin@practicesoftwaretesting.com',
  password: 'welcome01',
};

export const CUSTOMER_CREDENTIALS = {
  email: 'customer@practicesoftwaretesting.com',
  password: 'welcome01',
};
