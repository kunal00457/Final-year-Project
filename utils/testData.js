// testData.js
// Purpose: Dynamic test data generators and constants
// Layer: DDT

const { faker } = require('@faker-js/faker');

function generateUser() {
  const firstName = faker.person.firstName();
  const email = faker.internet.email({ firstName, lastName: faker.person.lastName() });
  const password = `${faker.internet.password({ length: 8, memorable: true, pattern: /[A-Za-z0-9]/ })}!${faker.string.numeric(2)}`;
  return {
    firstName,
    email,
    password,
    fullName: `${firstName} ${faker.person.lastName()}`
  };
}

function generateAddress() {
  return {
    name: faker.person.fullName(),
    address1: faker.location.streetAddress(),
    city: faker.location.city(),
    state: faker.location.state({ abbreviated: true }),
    zip: faker.location.zipCode('#####'),
    country: 'United States'
  };
}

function generateContactMessage() {
  return {
    name: faker.person.fullName(),
    email: faker.internet.email(),
    message: faker.lorem.words(25)
  };
}

function generateInvalidEmail() {
  return faker.string.alpha({ length: 10 }).toLowerCase();
}

function generateShortPassword() {
  return faker.string.alphanumeric({ length: 4 });
}

function generateWeakPassword() {
  return faker.string.alpha({ length: 5 }).toLowerCase();
}

function generateLongSearchTerm() {
  return faker.lorem.words(40).replace(/\s/g, '');
}

function generateSpecialCharsString() {
  return '!@#$%^&*()_+-=[]{}|;\':\",./<>?';
}

function getRandomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

const VALID_SEARCH_TERMS = [
  'handmade ring',
  'vintage lamp',
  'custom mug',
  'wooden bookmark',
  'silk scarf',
  'ceramic bowl',
  'leather wallet',
  'knitted hat',
  'gold necklace',
  'macrame wall hanging'
];

const INVALID_EMAIL_FORMATS = [
  'plainaddress',
  'missing-at.com',
  'missingdomain@',
  '@missingusername.com',
  'username@.com'
];

const PRODUCT_CATEGORIES = [
  'Jewelry',
  'Home & Living',
  'Clothing',
  'Art & Collectibles',
  'Craft Supplies',
  'Wedding',
  'Toys & Entertainment',
  'Vintage'
];

module.exports = {
  generateUser,
  generateAddress,
  generateContactMessage,
  generateInvalidEmail,
  generateShortPassword,
  generateWeakPassword,
  generateLongSearchTerm,
  generateSpecialCharsString,
  getRandomItem,
  VALID_SEARCH_TERMS,
  INVALID_EMAIL_FORMATS,
  PRODUCT_CATEGORIES
};
