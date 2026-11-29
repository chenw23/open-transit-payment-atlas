import type { BusSystem, PaymentStatus, TransitSystem } from "./schema";

export const SITE_NAME = "Open Transit Payment Atlas";
export const SITE_ORIGIN = "https://chenw23.github.io";
export const SITE_BASE_PATH = "/open-transit-payment-atlas";
export const SITE_ORGANIZATION_ID = `${SITE_ORIGIN}${SITE_BASE_PATH}/#organization`;
export const SITE_WEBSITE_ID = `${SITE_ORIGIN}${SITE_BASE_PATH}/#website`;
export const DATA_CATALOG_ID = `${SITE_ORIGIN}${SITE_BASE_PATH}/#catalog`;
export const RAIL_DATASET_ID = `${SITE_ORIGIN}${SITE_BASE_PATH}/#rail-dataset`;
export const BUS_DATASET_ID = `${SITE_ORIGIN}${SITE_BASE_PATH}/bus/#bus-dataset`;

export const HOME_TITLE =
  "Rail Transit Payment Methods | Open Transit Payment Atlas";

const SUPPORT_PHRASES: Record<PaymentStatus, string> = {
  yes: "supported",
  partial: "partially supported",
  planned: "planned",
  no: "not supported",
  unknown: "not yet verified",
  deprecated: "being withdrawn",
};

function locationAwareName(city: string, name: string): string {
  const normalizedCity = city.toLocaleLowerCase("en");
  const normalizedName = name.toLocaleLowerCase("en");
  const firstDistinctiveCityWord = normalizedCity
    .split(/[\s/-]+/)
    .find((word) => word.length >= 4);
  const alreadyNamesLocation =
    normalizedName.includes(normalizedCity) ||
    (firstDistinctiveCityWord
      ? normalizedName.includes(firstDistinctiveCityWord)
      : false);

  return alreadyNamesLocation ? name : `${city} ${name}`;
}

function titleName(city: string, name: string): string {
  return locationAwareName(city, name).replaceAll(" and ", " & ");
}

function documentedSchemes(
  status: PaymentStatus,
  schemes: string[],
): string {
  return ["yes", "partial", "planned"].includes(status) && schemes.length
    ? ` Documented schemes: ${schemes.join(", ")}.`
    : "";
}

export function homeDescription(
  systemCount: number,
  countryCount: number,
): string {
  return `Compare fare-gate and ticket-machine payment methods for ${systemCount} metro and urban rail systems across ${countryCount} countries and regions, excluding mainland China.`;
}

export function systemTitle(system: TransitSystem): string {
  return `${titleName(system.city, system.system)} Payment Guide | Transit Atlas`;
}

export function systemDescription(system: TransitSystem): string {
  const bankCardStatus =
    system.payment.gate_entry.contactless_bank_card.status;
  return `${system.system} payment guide: bank-card gate entry is ${SUPPORT_PHRASES[bankCardStatus]}. Check fare cards, mobile wallets, QR tickets, cash and ticket-machine payments in ${system.city}.`;
}

export function systemBankCardAnswer(system: TransitSystem): string {
  const method = system.payment.gate_entry.contactless_bank_card;
  const answer: Record<PaymentStatus, string> = {
    yes: `Yes. ${system.system} accepts physical contactless bank cards directly at its fare gates.`,
    partial: `Partly. ${system.system} has limited contactless bank-card entry; availability can depend on the line, station, gate, issuer or card type.`,
    planned: `${system.system} has announced contactless bank-card gate entry, but the rollout is not yet complete.`,
    no: `No. ${system.system} does not currently accept physical contactless bank cards directly at its fare gates.`,
    unknown: `Direct contactless bank-card gate entry has not yet been verified for ${system.system}.`,
    deprecated: `Contactless bank-card gate entry on ${system.system} is being withdrawn or is no longer generally available.`,
  };

  return `${answer[method.status]}${documentedSchemes(method.status, method.schemes)}`;
}

export function systemModifiedDate(system: TransitSystem): string {
  return [system.last_verified, ...system.sources.map((source) => source.accessed)]
    .sort()
    .at(-1) as string;
}

export function busSystemTitle(system: BusSystem): string {
  return `${titleName(system.city, system.network)} Payment Guide | Transit Atlas`;
}

export function busSystemDescription(system: BusSystem): string {
  const bankCardStatus = system.payment.contactless_bank_card.status;
  const cashStatus = system.payment.cash.status;
  const tapOff = {
    required: "required",
    not_required: "not required",
    route_dependent: "route dependent",
    unknown: "not verified",
  }[system.exit_validation];
  return `${system.network} fare guide: bank-card taps are ${SUPPORT_PHRASES[bankCardStatus]}; cash is ${SUPPORT_PHRASES[cashStatus]}; tap-off is ${tapOff}. Check cards, mobile tickets and passes.`;
}

export function busSystemBankCardAnswer(system: BusSystem): string {
  const method = system.payment.contactless_bank_card;
  const answer: Record<PaymentStatus, string> = {
    yes: `Yes. This network accepts physical contactless bank cards directly on board.`,
    partial: `Partly. Bank-card payment on ${system.network} is limited by route, vehicle, reader, issuer or card type.`,
    planned: `${system.network} has announced onboard bank-card payment, but the rollout is not yet complete.`,
    no: `No. ${system.network} does not currently accept physical contactless bank cards directly as the onboard fare credential.`,
    unknown: `Direct onboard contactless bank-card payment has not yet been verified for ${system.network}.`,
    deprecated: `Onboard contactless bank-card payment on ${system.network} is being withdrawn or is no longer generally available.`,
  };

  return `${answer[method.status]}${documentedSchemes(method.status, method.schemes)}`;
}

export function busSystemCashAnswer(system: BusSystem): string {
  const answer: Record<PaymentStatus, string> = {
    yes: "Cash is accepted on board, subject to the network's fare and change rules.",
    partial: "Cash is accepted only on some routes, vehicles or fare products.",
    planned: "Onboard cash acceptance has been announced but is not yet generally available.",
    no: "Cash is not accepted on board.",
    unknown: "Onboard cash acceptance has not yet been verified.",
    deprecated: "Onboard cash payment is being withdrawn or is no longer generally available.",
  };
  return answer[system.payment.cash.status];
}

export function busSystemModifiedDate(system: BusSystem): string {
  return [system.last_verified, ...system.sources.map((source) => source.accessed)]
    .sort()
    .at(-1) as string;
}

export function siteUrl(path = "/"): URL {
  const siteOrigin = new URL(SITE_ORIGIN);
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return new URL(`${SITE_BASE_PATH}${normalizedPath}`, siteOrigin);
}
