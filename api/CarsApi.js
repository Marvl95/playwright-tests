const CARS_ENDPOINT = '/api/cars';

export const CAR_BRANDS = {
  audi: { id: 1, title: 'Audi' },
  bmw: { id: 2, title: 'BMW' },
};

export const CAR_MODELS = {
  audiTT: { id: 1, title: 'TT' },
  bmwThree: { id: 6, title: '3' },
};

export const MILEAGE = { min: 0, max: 999999 };

export const NON_EXISTENT_ID = 999999;

export const buildCar = (overrides = {}) => ({
  carBrandId: CAR_BRANDS.audi.id,
  carModelId: CAR_MODELS.audiTT.id,
  mileage: 100,
  ...overrides,
});

export class CarsApi {
  constructor(request) {
    this.request = request;
  }

  create(car) {
    return this.request.post(CARS_ENDPOINT, { data: car });
  }

  list() {
    return this.request.get(CARS_ENDPOINT);
  }

  getById(carId) {
    return this.request.get(`${CARS_ENDPOINT}/${carId}`);
  }
}
