package org.opentripplanner.ext.transitcorridorfrequency.configure;

import dagger.Module;
import dagger.Provides;
import jakarta.inject.Singleton;
import javax.annotation.Nullable;
import org.opentripplanner.ext.transitcorridorfrequency.CorridorFrequencyGraphBuilder;
import org.opentripplanner.ext.transitcorridorfrequency.CorridorFrequencyRepository;
import org.opentripplanner.ext.transitcorridorfrequency.service.CorridorFrequencyService;
import org.opentripplanner.ext.transitcorridorfrequency.service.DefaultCorridorFrequencyService;
import org.opentripplanner.framework.application.OTPFeature;
import org.opentripplanner.transit.service.TimetableRepository;
import org.opentripplanner.transit.service.TransitService;

@Module
public class CorridorFrequencyModule {

  @Provides
  @Singleton
  @Nullable
  public CorridorFrequencyRepository provideCorridorFrequencyRepository() {
    if (OTPFeature.TransitCorridorFrequencyApi.isOff()) {
      return null;
    }
    return new CorridorFrequencyRepository();
  }

  @Provides
  @Nullable
  public static CorridorFrequencyService provideCorridorFrequencyService(
    @Nullable CorridorFrequencyRepository repository,
    TransitService transitService
  ) {
    if (OTPFeature.TransitCorridorFrequencyApi.isOff()) {
      return null;
    }
    return new DefaultCorridorFrequencyService(repository, transitService);
  }

  @Provides
  @Nullable
  public static CorridorFrequencyGraphBuilder provideCorridorFrequencyGraphBuilder(
    @Nullable CorridorFrequencyRepository repository,
    TimetableRepository timetableRepository
  ) {
    if (OTPFeature.TransitCorridorFrequencyApi.isOff()) {
      return null;
    }
    return new CorridorFrequencyGraphBuilder(timetableRepository, repository);
  }
}
