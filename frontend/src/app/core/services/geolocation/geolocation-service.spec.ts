import { TestBed } from '@angular/core/testing';

import { GeolocationService } from './geolocation-service';

const DEFAULT_COORDS = [41.3851, 2.1734];

const positionMock = {
  coords: {
    latitude: 40.4168,
    longitude: -3.7038,
  },
} as GeolocationPosition;

const positionErrorMock = {
  code: 1,
  message: 'Permission denied',
} as GeolocationPositionError;

describe('GeolocationService', () => {
  let service: GeolocationService;

  const mockGpsSuccess = () =>
    spyOn(navigator.geolocation, 'getCurrentPosition')
      .and.callFake(success => success(positionMock));

  const mockGpsFailure = () =>
    spyOn(navigator.geolocation, 'getCurrentPosition')
      .and.callFake((_success, error) => error?.(positionErrorMock));

  const mockIpResponse = (body: BodyInit | null, init?: ResponseInit) =>
    spyOn(window, 'fetch').and.resolveTo(new Response(body, init));

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GeolocationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getCurrentLocation', () => {

    it('should resolve with latitude and longitude when GPS works', async () => {
      const getCurrentPositionSpy = mockGpsSuccess();

      const result = await service.getCurrentLocation();

      expect(getCurrentPositionSpy).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.any(Function),
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 60000,
        }
      );
      expect(result).toEqual([40.4168, -3.7038]);
    });

    it('should not request the IP location when GPS works', async () => {
      mockGpsSuccess();
      const fetchSpy = spyOn(window, 'fetch');

      await service.getCurrentLocation();

      expect(fetchSpy).not.toHaveBeenCalled();
    });

    it('should use IP location when GPS fails', async () => {
      mockGpsFailure();
      const fetchSpy = mockIpResponse(JSON.stringify({
        latitude: 41.3874,
        longitude: 2.1686,
      }));

      const result = await service.getCurrentLocation();

      expect(fetchSpy).toHaveBeenCalledWith('https://ipapi.co/json/');
      expect(result).toEqual([41.3874, 2.1686]);
    });

    it('should use IP location when geolocation is not supported', async () => {
      spyOnProperty(navigator, 'geolocation', 'get').and.returnValue(undefined as unknown as Geolocation);
      const fetchSpy = mockIpResponse(JSON.stringify({
        latitude: 41.3874,
        longitude: 2.1686,
      }));

      const result = await service.getCurrentLocation();

      expect(fetchSpy).toHaveBeenCalledWith('https://ipapi.co/json/');
      expect(result).toEqual([41.3874, 2.1686]);
    });

    it('should return default coordinates when GPS and IP fail', async () => {
      mockGpsFailure();
      spyOn(window, 'fetch').and.rejectWith('IP error');

      const result = await service.getCurrentLocation();

      expect(result).toEqual(DEFAULT_COORDS);
    });

    it('should return default coordinates when geolocation is not supported and IP fails', async () => {
      spyOnProperty(navigator, 'geolocation', 'get').and.returnValue(undefined as unknown as Geolocation);
      spyOn(window, 'fetch').and.rejectWith('IP error');

      const result = await service.getCurrentLocation();

      expect(result).toEqual(DEFAULT_COORDS);
    });

    it('should return default coordinates when the IP response is not ok', async () => {
      mockGpsFailure();
      mockIpResponse('error', { status: 500 });

      const result = await service.getCurrentLocation();

      expect(result).toEqual(DEFAULT_COORDS);
    });

    it('should return default coordinates when the IP response has no latitude', async () => {
      mockGpsFailure();
      mockIpResponse(JSON.stringify({ longitude: 2.1686 }));

      const result = await service.getCurrentLocation();

      expect(result).toEqual(DEFAULT_COORDS);
    });

    it('should return default coordinates when the IP response has no longitude', async () => {
      mockGpsFailure();
      mockIpResponse(JSON.stringify({ latitude: 41.3874 }));

      const result = await service.getCurrentLocation();

      expect(result).toEqual(DEFAULT_COORDS);
    });

    it('should return default coordinates when the IP response is not valid JSON', async () => {
      mockGpsFailure();
      mockIpResponse('not json');

      const result = await service.getCurrentLocation();

      expect(result).toEqual(DEFAULT_COORDS);
    });

  });

});
