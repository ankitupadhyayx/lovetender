/**
 * Central names configuration — edit ONLY this file to personalize the website
 * for anyone else in the future!
 */
export const NAMES = {
  // Sender details (default: 'Him')
  sender: 'Him',
  senderFull: 'Him',
  senderCode: 'HIM', // 3-letter railway station code on Page 1 ticket
  senderInitial: 'H', // Wax seal initial on Page 4 envelope

  // Recipient details (default: 'Her')
  recipient: 'Her',
  recipientNick: 'Her', // Optional nickname (e.g. set same as recipient if unused)
  recipientCode: 'HER', // 3-letter railway station code on Page 1 ticket
  recipientInitial: 'H', // Wax seal initial on Page 4 envelope

  // Railway ticket identifiers on Page 1
  pnrCode: 'H4H-2027',
  ticketSerial: '0101-2027-H2H',
};

/**
 * Formats "Name (Nick)" when nickname differs from recipient, otherwise just "Name".
 */
export function formatRecipientDisplay() {
  if (!NAMES.recipientNick || NAMES.recipientNick === NAMES.recipient) {
    return NAMES.recipient;
  }
  return `${NAMES.recipient} (${NAMES.recipientNick})`;
}
