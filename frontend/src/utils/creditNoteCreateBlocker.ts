export type CreditNoteCreateBlocker = {
  message: string;
  targetId: string;
  focusTargetId?: string;
};

/** The first required step to complete before a credit note can be created. */
export function creditNoteCreateBlocker({
  hasLedger,
  hasAvailableInvoices,
  hasInvoice,
  hasLineItems,
  hasAmount,
  creditNoteType,
  direction,
  firstLineIsSerial = false,
}: {
  hasLedger: boolean;
  hasAvailableInvoices: boolean;
  hasInvoice: boolean;
  hasLineItems: boolean;
  hasAmount: boolean;
  creditNoteType: 'return' | 'discount';
  direction: 'inward' | 'outward';
  firstLineIsSerial?: boolean;
}): CreditNoteCreateBlocker | null {
  if (!hasLedger) {
    return { message: 'Pick who this credit note is for.', targetId: 'credit-note-ledger' };
  }
  if (!hasAvailableInvoices) {
    const noun = direction === 'inward' ? 'supplier' : 'customer';
    return {
      message: `This ${noun} has no bills to credit. Pick another ${noun}.`,
      targetId: 'credit-note-ledger',
    };
  }
  if (!hasInvoice || !hasLineItems) {
    return { message: 'Pick the bill the goods came from.', targetId: 'credit-note-first-invoice' };
  }
  if (!hasAmount) {
    if (creditNoteType === 'return' && direction === 'outward' && firstLineIsSerial) {
      return {
        message: 'Tick the serial numbers coming back.',
        targetId: 'credit-line-serials-0-list',
        focusTargetId: 'credit-line-serials-0-first',
      };
    }
    return creditNoteType === 'discount'
      ? { message: 'Enter how much discount to give.', targetId: 'credit-line-input-0' }
      : { message: 'Enter how many items are coming back.', targetId: 'credit-line-input-0' };
  }
  return null;
}
