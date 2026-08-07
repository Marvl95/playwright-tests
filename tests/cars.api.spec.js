import { test, expect } from '../fixtures/index.js';
import {
  CarsApi,
  CAR_BRANDS,
  CAR_MODELS,
  MILEAGE,
  NON_EXISTENT_ID,
  buildCar,
} from '../api/CarsApi';

const validCar = buildCar();
const MILEAGE_RANGE_ERROR = `Mileage has to be from ${MILEAGE.min} to ${MILEAGE.max}`;

test.describe('qauto API — POST /api/cars', () => {
  test.describe('positive', () => {
    test('creates a car with valid data', async ({ carsApi }) => {
      const car = buildCar({
        carBrandId: CAR_BRANDS.bmw.id,
        carModelId: CAR_MODELS.bmwThree.id,
        mileage: 4200,
      });

      const response = await carsApi.create(car);

      expect(response.status()).toBe(201);
      const { status, data } = await response.json();
      expect(status).toBe('ok');
      expect(data).toMatchObject({
        carBrandId: car.carBrandId,
        carModelId: car.carModelId,
        mileage: car.mileage,
        initialMileage: car.mileage,
        brand: CAR_BRANDS.bmw.title,
        model: CAR_MODELS.bmwThree.title,
      });
      expect(data.id).toBeGreaterThan(0);
    });

    for (const mileage of [MILEAGE.min, MILEAGE.max]) {
      test(`creates a car with a boundary mileage of ${mileage}`, async ({ carsApi }) => {
        const response = await carsApi.create(buildCar({ mileage }));

        expect(response.status()).toBe(201);
        const { data } = await response.json();
        expect(data.mileage).toBe(mileage);
      });
    }

    test('created car is returned by GET /api/cars', async ({ carsApi }) => {
      const created = await carsApi.create(buildCar({ mileage: 777 }));
      const { data: createdCar } = await created.json();

      const list = await carsApi.list();

      expect(list.status()).toBe(200);
      const { data: cars } = await list.json();
      expect(cars.map((car) => car.id)).toContain(createdCar.id);
    });

    test('each created car gets a unique id', async ({ carsApi }) => {
      const [first, second] = await Promise.all([
        carsApi.create(buildCar()),
        carsApi.create(buildCar()),
      ]);

      const firstId = (await first.json()).data.id;
      const secondId = (await second.json()).data.id;

      expect(firstId).not.toBe(secondId);
    });
  });

  test.describe('negative', () => {
    const invalidCases = [
      {
        title: 'carBrandId is missing',
        payload: { carModelId: validCar.carModelId, mileage: validCar.mileage },
        status: 400,
        message: 'Car brand id is required',
      },
      {
        title: 'carModelId is missing',
        payload: { carBrandId: validCar.carBrandId, mileage: validCar.mileage },
        status: 400,
        message: 'Car model id is required',
      },
      {
        title: 'mileage is missing',
        payload: { carBrandId: validCar.carBrandId, carModelId: validCar.carModelId },
        status: 400,
        message: 'Mileage is required',
      },
      {
        title: 'the body is empty',
        payload: {},
        status: 400,
        message: 'Car brand id is required',
      },
      {
        title: 'carBrandId has a wrong type',
        payload: buildCar({ carBrandId: 'Audi' }),
        status: 400,
        message: 'Invalid car brand type',
      },
      {
        title: 'mileage has a wrong type',
        payload: buildCar({ mileage: 'a lot' }),
        status: 400,
        message: 'Invalid mileage type',
      },
      {
        title: `mileage is below ${MILEAGE.min}`,
        payload: buildCar({ mileage: MILEAGE.min - 1 }),
        status: 400,
        message: MILEAGE_RANGE_ERROR,
      },
      {
        title: `mileage is above ${MILEAGE.max}`,
        payload: buildCar({ mileage: MILEAGE.max + 1 }),
        status: 400,
        message: MILEAGE_RANGE_ERROR,
      },
      {
        title: 'carBrandId does not exist',
        payload: buildCar({ carBrandId: NON_EXISTENT_ID }),
        status: 404,
        message: 'Brand not found',
      },
      {
        title: 'carModelId does not exist',
        payload: buildCar({ carModelId: NON_EXISTENT_ID }),
        status: 404,
        message: 'Model not found',
      },
      {
        title: 'the model belongs to another brand',
        payload: buildCar({
          carBrandId: CAR_BRANDS.audi.id,
          carModelId: CAR_MODELS.bmwThree.id,
        }),
        status: 404,
        message: 'Model not found',
      },
    ];

    for (const { title, payload, status, message } of invalidCases) {
      test(`rejects a car when ${title}`, async ({ carsApi }) => {
        const response = await carsApi.create(payload);

        expect(response.status()).toBe(status);
        expect(await response.json()).toEqual({ status: 'error', message });
      });
    }

    // Uses the plain `request` context, which carries no session cookie.
    test('rejects a car for an unauthenticated user', async ({ request }) => {
      const response = await new CarsApi(request).create(validCar);

      expect(response.status()).toBe(401);
      expect(await response.json()).toEqual({ status: 'error', message: 'Not authenticated' });
    });

    test('does not create a car when the payload is invalid', async ({ carsApi }) => {
      await carsApi.create(buildCar({ mileage: MILEAGE.max + 1 }));

      const list = await carsApi.list();
      const { data: cars } = await list.json();

      expect(cars).toEqual([]);
    });
  });
});
