import { describe, expect, it } from 'vitest';
import { creditNoteCreateBlocker } from './creditNoteCreateBlocker.ts';

describe('creditNoteCreateBlocker (issue 1582)', () => {
  const ready = {
    hasLedger: true,
    hasAvailableInvoices: true,
    hasInvoice: true,
    hasLineItems: true,
    hasAmount: true,
    creditNoteType: 'return' as const,
    direction: 'outward' as const,
  };

  it('asks for the customer or supplier first', () => {
    expect(creditNoteCreateBlocker({ ...ready, hasLedger: false })).toEqual({
      message: 'Pick who this credit note is for.',
      targetId: 'credit-note-ledger',
    });
  });

  it('asks for another customer when the selected customer has no bills', () => {
    expect(creditNoteCreateBlocker({ ...ready, hasAvailableInvoices: false })).toEqual({
      message: 'This customer has no bills to credit. Pick another customer.',
      targetId: 'credit-note-ledger',
    });
  });

  it('asks for another supplier when the selected supplier has no bills', () => {
    expect(creditNoteCreateBlocker({ ...ready, hasAvailableInvoices: false, direction: 'inward' })).toEqual({
      message: 'This supplier has no bills to credit. Pick another supplier.',
      targetId: 'credit-note-ledger',
    });
  });

  it('asks for a bill before an amount', () => {
    expect(creditNoteCreateBlocker({ ...ready, hasInvoice: false, hasAmount: false })).toEqual({
      message: 'Pick the bill the goods came from.',
      targetId: 'credit-note-first-invoice',
    });
  });

  it('does not ask for a quantity when the selected invoice has no line inputs', () => {
    expect(creditNoteCreateBlocker({ ...ready, hasLineItems: false, hasAmount: false })).toEqual({
      message: 'Pick the bill the goods came from.',
      targetId: 'credit-note-first-invoice',
    });
  });

  it('asks for a return quantity when the selected bill has no amount', () => {
    expect(creditNoteCreateBlocker({ ...ready, hasAmount: false })).toEqual({
      message: 'Enter how many items are coming back.',
      targetId: 'credit-line-input-0',
    });
  });

  it('targets the serial list and first tickable serial for a customer return with a serial first line', () => {
    expect(creditNoteCreateBlocker({ ...ready, hasAmount: false, firstLineIsSerial: true })).toEqual({
      message: 'Tick the serial numbers coming back.',
      targetId: 'credit-line-serials-0-list',
      focusTargetId: 'credit-line-serials-0-first',
    });
  });

  it('keeps the quantity target for a normal first line or a supplier return', () => {
    const expected = { message: 'Enter how many items are coming back.', targetId: 'credit-line-input-0' };
    expect(creditNoteCreateBlocker({ ...ready, hasAmount: false, firstLineIsSerial: false })).toEqual(expected);
    expect(creditNoteCreateBlocker({ ...ready, hasAmount: false, firstLineIsSerial: true, direction: 'inward' })).toEqual(expected);
  });

  it('does not block a serial return with an amount or skip earlier required fields', () => {
    expect(creditNoteCreateBlocker({ ...ready, firstLineIsSerial: true })).toBeNull();
    expect(creditNoteCreateBlocker({ ...ready, hasAmount: false, firstLineIsSerial: true, hasInvoice: false })).toEqual({
      message: 'Pick the bill the goods came from.',
      targetId: 'credit-note-first-invoice',
    });
  });

  it('asks for a discount amount for discount notes', () => {
    expect(creditNoteCreateBlocker({ ...ready, hasAmount: false, creditNoteType: 'discount', firstLineIsSerial: true })).toEqual({
      message: 'Enter how much discount to give.',
      targetId: 'credit-line-input-0',
    });
  });

  it('returns no blocker once all required steps are complete', () => {
    expect(creditNoteCreateBlocker(ready)).toBeNull();
  });
});
