package org.opentripplanner.apis.gtfs.datafetchers;

import graphql.schema.DataFetcher;
import graphql.schema.DataFetchingEnvironment;
import java.util.Arrays;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.LineString;
import org.opentripplanner.apis.gtfs.generated.GraphQLDataFetchers;
import org.opentripplanner.ext.transitcorridorfrequency.service.CorridorFrequencyService.CorridorSegmentResult;

public class CorridorSegmentImpl implements GraphQLDataFetchers.GraphQLCorridorSegment {

  @Override
  public DataFetcher<Object> fromStop() {
    return environment -> getSource(environment).segment().getFromStop();
  }

  @Override
  public DataFetcher<Object> toStop() {
    return environment -> getSource(environment).segment().getToStop();
  }

  @Override
  public DataFetcher<Integer> numberOfTrips() {
    return environment -> getSource(environment).numberOfTrips();
  }

  @Override
  public DataFetcher<Iterable<org.opentripplanner.transit.model.network.Route>> routes() {
    return environment -> getSource(environment).getRoutes();
  }

  @Override
  public DataFetcher<Iterable<Coordinate>> shape() {
    return environment -> {
      LineString shape = getSource(environment).segment().getShape();
      if (shape == null) {
        return null;
      }
      return Arrays.asList(shape.getCoordinates());
    };
  }

  private CorridorSegmentResult getSource(DataFetchingEnvironment environment) {
    return environment.getSource();
  }
}
