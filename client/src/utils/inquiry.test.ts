import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getDivisionById,
  getDivisionLabel,
  validateInquiryForm,
} from './inquiry';

test('getDivisionById returns matching division with websiteUrl and undefined for unknown id', () => {
  const infotech = getDivisionById('infotech');
  assert.ok(infotech);
  assert.equal(infotech.title, 'Infotech');
  assert.equal(infotech.websiteUrl, 'https://acticosinfotech.com/');

  // @ts-expect-error testing runtime unknown input
  assert.equal(getDivisionById('unknown'), undefined);
});

test('validateInquiryForm rejects empty or invalid inputs and accepts valid data', () => {
  const emptyErrors = validateInquiryForm({
    name: ' ',
    email: 'not-an-email',
    phone: '',
    division: 'group',
    message: 'short',
  });
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.message);

  const validErrors = validateInquiryForm({
    name: 'Alex Morgan',
    email: 'alex@company.com',
    phone: '+91 98200 00000',
    division: 'infotech',
    message: 'Looking to build an enterprise portal for our regional dealers.',
  });
  assert.deepEqual(validErrors, {});
});

test('validateInquiryForm only validates phone when one is supplied', () => {
  const optionalPhone = validateInquiryForm({
    name: 'Alex Morgan',
    email: 'alex@company.com',
    phone: '',
    division: 'group',
    message: 'Looking to discuss a group partnership.',
  });
  assert.deepEqual(optionalPhone, {});

  const invalidPhone = validateInquiryForm({
    name: 'Alex Morgan',
    email: 'alex@company.com',
    phone: '12',
    division: 'group',
    message: 'Looking to discuss a group partnership.',
  });
  assert.ok(invalidPhone.phone);
});

test('getDivisionLabel formats group and division labels cleanly', () => {
  assert.equal(getDivisionLabel('group'), 'Group Partnerships');
  assert.equal(getDivisionLabel('international'), 'Acticos International');
});
