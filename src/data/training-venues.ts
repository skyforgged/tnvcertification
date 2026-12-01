import { DEFAULT_TRAINING_VENUE_ID, trainingVenues, type TrainingVenueId } from "../site.ts";

export type TrainingVenue = (typeof trainingVenues)[TrainingVenueId];

const isTrainingVenueId = (value: string): value is TrainingVenueId =>
  Object.prototype.hasOwnProperty.call(trainingVenues, value);

export function resolveTrainingVenue(venueId?: string): TrainingVenue {
  if (venueId && isTrainingVenueId(venueId)) return trainingVenues[venueId];
  return trainingVenues[DEFAULT_TRAINING_VENUE_ID];
}

export function shouldShowTrainingVenue(locationType?: string): boolean {
  return locationType !== "online";
}

export function trainingVenueLabel(venueId?: string): string {
  const venue = resolveTrainingVenue(venueId);
  return [venue.name, venue.address.city, venue.address.province].filter(Boolean).join(", ");
}
