package org.opentripplanner.ext.transitcorridorfrequency;

import java.util.HashMap;
import java.util.Map;
import org.locationtech.jts.geom.LineString;
import org.opentripplanner.core.model.id.FeedScopedId;
import org.opentripplanner.ext.transitcorridorfrequency.model.CorridorSegment;
import org.opentripplanner.graph_builder.model.GraphBuilderModule;
import org.opentripplanner.transit.model.network.TripPattern;
import org.opentripplanner.transit.model.site.StopLocation;
import org.opentripplanner.transit.model.timetable.TripTimes;
import org.opentripplanner.transit.service.TimetableRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class CorridorFrequencyGraphBuilder implements GraphBuilderModule {

  private static final Logger LOG = LoggerFactory.getLogger(CorridorFrequencyGraphBuilder.class);

  private final TimetableRepository timetableRepository;
  private final CorridorFrequencyRepository corridorFrequencyRepository;

  public CorridorFrequencyGraphBuilder(
    TimetableRepository timetableRepository,
    CorridorFrequencyRepository corridorFrequencyRepository
  ) {
    this.timetableRepository = timetableRepository;
    this.corridorFrequencyRepository = corridorFrequencyRepository;
  }

  @Override
  public void buildGraph() {
    LOG.info("Building corridor frequency data...");
    corridorFrequencyRepository.clear();

    Map<SegmentKey, CorridorSegment> segmentMap = new HashMap<>();

    for (TripPattern pattern : timetableRepository.getAllTripPatterns()) {
      processPattern(pattern, segmentMap);
    }

    for (CorridorSegment segment : segmentMap.values()) {
      corridorFrequencyRepository.addSegment(segment.getFromStop(), segment.getToStop(), segment);
    }

    LOG.info(
      "Built corridor frequency data with {} segments",
      corridorFrequencyRepository.getSegmentCount()
    );
  }

  private void processPattern(TripPattern pattern, Map<SegmentKey, CorridorSegment> segmentMap) {
    var stops = pattern.getStops();
    if (stops.size() < 2) {
      return;
    }

    for (int i = 0; i < stops.size() - 1; i++) {
      StopLocation fromStop = stops.get(i);
      StopLocation toStop = stops.get(i + 1);
      final int stopIndex = i;

      SegmentKey key = new SegmentKey(fromStop.getId(), toStop.getId());

      CorridorSegment segment = segmentMap.computeIfAbsent(key, k -> {
        LineString hopGeometry = pattern.getHopGeometry(stopIndex);
        return new CorridorSegment(fromStop, toStop, hopGeometry);
      });

      for (TripTimes tripTimes : pattern.getScheduledTimetable().getTripTimes()) {
        var route = tripTimes.getTrip().getRoute();
        int departureTime = tripTimes.getDepartureTime(i);
        int arrivalTime = tripTimes.getArrivalTime(i + 1);
        int serviceCode = tripTimes.getServiceCode();
        String feedId = route.getId().getFeedId();

        segment.addTrip(
          new CorridorSegment.TripEntry(route, departureTime, arrivalTime, serviceCode, feedId)
        );
      }
    }
  }

  private record SegmentKey(FeedScopedId fromStopId, FeedScopedId toStopId) {}
}
