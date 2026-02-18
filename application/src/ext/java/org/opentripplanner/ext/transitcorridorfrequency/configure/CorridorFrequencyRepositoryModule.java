package org.opentripplanner.ext.transitcorridorfrequency.configure;

import dagger.Module;
import dagger.Provides;
import jakarta.inject.Singleton;
import javax.annotation.Nullable;
import org.opentripplanner.ext.transitcorridorfrequency.CorridorFrequencyRepository;
import org.opentripplanner.framework.application.OTPFeature;

@Module
public class CorridorFrequencyRepositoryModule {

  @Provides
  @Singleton
  @Nullable
  static CorridorFrequencyRepository provideCorridorFrequencyRepository() {
    if (OTPFeature.TransitCorridorFrequencyApi.isOff()) {
      return null;
    }
    return new CorridorFrequencyRepository();
  }
}
