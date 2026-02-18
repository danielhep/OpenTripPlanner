package org.opentripplanner.ext.transitcorridorfrequency.model;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.locationtech.jts.geom.LineString;
import org.opentripplanner.transit.model.network.Route;
import org.opentripplanner.transit.model.site.StopLocation;

public class CorridorSegment implements Serializable {

  private final StopLocation fromStop;
  private final StopLocation toStop;
  private final Set<Route> routes;
  private final LineString shape;
  private final List<TripEntry> tripEntries;

  public CorridorSegment(StopLocation fromStop, StopLocation toStop, LineString shape) {
    this.fromStop = fromStop;
    this.toStop = toStop;
    this.routes = new HashSet<>();
    this.shape = shape;
    this.tripEntries = new ArrayList<>();
  }

  public void addTrip(TripEntry tripEntry) {
    this.tripEntries.add(tripEntry);
    this.routes.add(tripEntry.route());
  }

  public StopLocation getFromStop() {
    return fromStop;
  }

  public StopLocation getToStop() {
    return toStop;
  }

  public Set<Route> getRoutes() {
    return Set.copyOf(routes);
  }

  public LineString getShape() {
    return shape;
  }

  public List<TripEntry> getTripEntries() {
    return List.copyOf(tripEntries);
  }

  public int getTripCount() {
    return tripEntries.size();
  }

  public record TripEntry(
    Route route,
    int departureTime,
    int arrivalTime,
    int serviceCode,
    String feedId
  ) {}
}
