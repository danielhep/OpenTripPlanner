package org.opentripplanner.ext.transitcorridorfrequency.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import org.opentripplanner.core.model.id.FeedScopedId;
import org.opentripplanner.ext.transitcorridorfrequency.model.CorridorSegment;
import org.opentripplanner.transit.model.network.Route;

public interface CorridorFrequencyService {
  List<CorridorSegmentResult> getCorridorSegments(
    LocalDate date,
    Integer fromTime,
    Integer toTime,
    Set<FeedScopedId> routeIds,
    Set<String> agencyIds,
    Set<String> feedIds
  );

  int getSegmentCount();

  record CorridorSegmentResult(
    CorridorSegment segment,
    int numberOfTrips,
    List<CorridorSegment.TripEntry> trips
  ) {
    public Set<Route> getRoutes() {
      return segment.getRoutes();
    }
  }
}
