package org.opentripplanner.ext.transitcorridorfrequency.service;

import gnu.trove.set.TIntSet;
import jakarta.inject.Inject;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import org.opentripplanner.core.model.id.FeedScopedId;
import org.opentripplanner.ext.transitcorridorfrequency.CorridorFrequencyRepository;
import org.opentripplanner.ext.transitcorridorfrequency.model.CorridorSegment;
import org.opentripplanner.transit.service.TransitService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class DefaultCorridorFrequencyService implements CorridorFrequencyService {

  private static final Logger LOG = LoggerFactory.getLogger(DefaultCorridorFrequencyService.class);

  private final CorridorFrequencyRepository repository;
  private final TransitService transitService;

  @Inject
  public DefaultCorridorFrequencyService(
    CorridorFrequencyRepository repository,
    TransitService transitService
  ) {
    this.repository = repository;
    this.transitService = transitService;
  }

  @Override
  public List<CorridorSegmentResult> getCorridorSegments(
    LocalDate date,
    Integer fromTime,
    Integer toTime,
    Set<FeedScopedId> routeIds,
    Set<String> agencyIds,
    Set<String> feedIds
  ) {
    TIntSet servicesRunning = transitService.getServiceCodesRunningForDate(date);

    return repository
      .getAllSegments()
      .stream()
      .map(segment ->
        filterSegment(segment, servicesRunning, fromTime, toTime, routeIds, agencyIds, feedIds)
      )
      .filter(result -> result.numberOfTrips() > 0)
      .collect(Collectors.toList());
  }

  private CorridorSegmentResult filterSegment(
    CorridorSegment segment,
    TIntSet servicesRunning,
    Integer fromTime,
    Integer toTime,
    Set<FeedScopedId> routeIds,
    Set<String> agencyIds,
    Set<String> feedIds
  ) {
    List<CorridorSegment.TripEntry> filteredTrips = segment
      .getTripEntries()
      .stream()
      .filter(trip -> servicesRunning.contains(trip.serviceCode()))
      .filter(trip -> fromTime == null || trip.departureTime() >= fromTime)
      .filter(trip -> toTime == null || trip.departureTime() <= toTime)
      .filter(
        trip -> routeIds == null || routeIds.isEmpty() || routeIds.contains(trip.route().getId())
      )
      .filter(trip -> feedIds == null || feedIds.isEmpty() || feedIds.contains(trip.feedId()))
      .filter(
        trip ->
          agencyIds == null ||
          agencyIds.isEmpty() ||
          (trip.route().getAgency() != null &&
            agencyIds.contains(trip.route().getAgency().getId().getId()))
      )
      .collect(Collectors.toList());

    CorridorSegment filteredSegment = new CorridorSegment(
      segment.getFromStop(),
      segment.getToStop(),
      segment.getShape()
    );
    filteredTrips.forEach(filteredSegment::addTrip);

    return new CorridorSegmentResult(filteredSegment, filteredTrips.size(), filteredTrips);
  }

  @Override
  public int getSegmentCount() {
    return repository.getSegmentCount();
  }
}
