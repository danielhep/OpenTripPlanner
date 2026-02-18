package org.opentripplanner.ext.transitcorridorfrequency;

import java.io.Serializable;
import java.util.Collection;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import org.opentripplanner.core.model.id.FeedScopedId;
import org.opentripplanner.ext.transitcorridorfrequency.model.CorridorSegment;
import org.opentripplanner.transit.model.site.StopLocation;

public class CorridorFrequencyRepository implements Serializable {

  private final Map<SegmentKey, CorridorSegment> segments = new HashMap<>();

  public void addSegment(StopLocation fromStop, StopLocation toStop, CorridorSegment segment) {
    SegmentKey key = new SegmentKey(fromStop.getId(), toStop.getId());
    segments.put(key, segment);
  }

  public Collection<CorridorSegment> getAllSegments() {
    return Collections.unmodifiableCollection(segments.values());
  }

  public int getSegmentCount() {
    return segments.size();
  }

  public void clear() {
    segments.clear();
  }

  private record SegmentKey(FeedScopedId fromStopId, FeedScopedId toStopId) {}
}
