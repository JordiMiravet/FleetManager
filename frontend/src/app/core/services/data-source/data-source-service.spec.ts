import { TestBed } from '@angular/core/testing';

import { DataSourceService } from './data-source-service';
import { DataSource } from './data-source.type';
import { environment } from '../../../../environments/environment';

describe('DataSourceService', () => {
  let service: DataSourceService;

  const originalDataSource = environment.dataSource;

  const createService = (dataSource: DataSource): DataSourceService => {
    Object.assign(environment, { dataSource });

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});

    return TestBed.inject(DataSourceService);
  };

  beforeEach(() => {
    service = createService('api');
  });

  afterEach(() => {
    Object.assign(environment, { dataSource: originalDataSource });
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('current()', () => {

    it('should return the environment dataSource value', () => {
      expect(service.current()).toBe('api');
    });

    it('should return mock when the environment dataSource is mock', () => {
      service = createService('mock');

      expect(service.current()).toBe('mock');
    });

  });

  describe('data source type checks', () => {

    it('should report api as the active source when the environment is api', () => {
      expect(service.isApi()).toBeTrue();
      expect(service.isMock()).toBeFalse();
    });

    it('should report mock as the active source when the environment is mock', () => {
      service = createService('mock');

      expect(service.isMock()).toBeTrue();
      expect(service.isApi()).toBeFalse();
    });

  });

  describe('reportApiFailure', () => {

    let warnSpy: jasmine.Spy;

    beforeEach(() => {
      warnSpy = spyOn(console, 'warn');
    });

    it('should set current to mock', () => {
      service.reportApiFailure();

      expect(service.current()).toBe('mock');
    });

    it('should make isMock() true and isApi() false', () => {
      service.reportApiFailure();

      expect(service.isMock()).toBeTrue();
      expect(service.isApi()).toBeFalse();
    });

    it('should remain mock if called multiple times', () => {
      service.reportApiFailure();
      service.reportApiFailure();

      expect(service.current()).toBe('mock');
    });

    it('should warn about the fallback to mock data', () => {
      service.reportApiFailure();

      expect(warnSpy).toHaveBeenCalledOnceWith('[DataSourceService] Backend unavailable, falling back to mock data.');
    });

    it('should warn only once if called multiple times', () => {
      service.reportApiFailure();
      service.reportApiFailure();

      expect(warnSpy).toHaveBeenCalledTimes(1);
    });

    it('should not warn nor change the source when it is already mock', () => {
      service = createService('mock');

      service.reportApiFailure();

      expect(service.current()).toBe('mock');
      expect(warnSpy).not.toHaveBeenCalled();
    });

  });

});
