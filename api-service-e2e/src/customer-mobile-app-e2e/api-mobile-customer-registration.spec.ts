import axios from 'axios';
import { authenticateMobileUserAndCheckStatus, authenticateMobileUserGetCode } from '../auth/auth-mobile-api';
import setupAxiosInterceptors from '../config/axios-helper-utils';
import { CustomerFixture } from '../../fixtures/customer-fixture';
import { AuthFixture } from '../../fixtures/auth-fixture';

let customerID = null;
let accessToken = null;
let device = {
  device_id: 'RP1A.200720.011',
  model: 'Samsung',
  device_name: 'Samsung',
  os_version: '11',
  platform: 'android',
  app_version: '2.5.3',
};

let headerDeviceID = 'RP1A.200720.011';

describe('Customer Registration', () => {
  const authFixture = new AuthFixture();
  const customerFixture = new CustomerFixture();

  beforeAll(async () => {});

  it('should register a new user', async () => {
    const registerUser = await authFixture.sendOTPNewUser('+966591234511');
    expect(registerUser.status).toBe(200);
    expect(registerUser.data.message).toBe('verification code is sent');
  });

  it('should login the user', async () => {
    const verifyOTP = await authFixture.verifyOTPNewUser('+966591234511', '3546', device, headerDeviceID);
    expect(verifyOTP.status).toBe(200);
    customerID = verifyOTP.data.customer.id;
    expect(verifyOTP.data.customer.status_id).toBe('new_account');
    accessToken = verifyOTP.data.access_token;
    axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
  });

  it('should sync the device', async () => {
    const syncDevice = await customerFixture.syncDevice({
      fcm_token:
        'ffAOAXDiTsy6wgdhuTLcKg:APA91bENpFPW5tKleTnFwkiA-8ISiermz8SgPB-4vNuw3FDgIGDbkb4EV-giTlYZtCbJawm1ZZ-NrFYYzqTS21cBKhh_x1Akdtq5vvXR2BwkpLFif3W',
      device: {
        device_id: 'RP1A.011',
        model: 'Samsung',
        device_name: 'Samsung',
        os_version: '11',
        platform: 'android',
        app_version: '2.5.3',
      },
    });

    expect(syncDevice.status).toBe(200);
  });
  it('should Logout User', async () => {
    const logoutDevice = await customerFixture.logoutUser({
      fcm_token:
        'ffAOAXDiTsy6wgdhuTLcKg:APA91bENpFPW5tKleTnFwkiA-8ISiermz8SgPB-4vNuw3FDgIGDbkb4EV-giTlYZtCbJawm1ZZ-NrFYYzqTS21cBKhh_x1Akdtq5vvXR2BwkpLFif3W',
    });
    expect(logoutDevice.status).toBe(200);
  });

  it('should login new user again to complete the registration', async () => {
    const registerUser = await authFixture.sendOTPNewUser('+966591234511');
    expect(registerUser.status).toBe(200);
    expect(registerUser.data.message).toBe('verification code is sent');
  });

  it('should verify the OTP', async () => {
    const verifyOTP = await authFixture.verifyOTPNewUser('+966591234511', '3546', device, headerDeviceID);
    expect(verifyOTP.status).toBe(200);
    customerID = verifyOTP.data.customer.id;
    expect(verifyOTP.data.customer.status_id).toBe('new_account');
    expect(verifyOTP.data.customer.status.rank).toBe(0);
    accessToken = verifyOTP.data.access_token;
    axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
  });

  it('should complete registration of customer', async () => {
    const completeRegistration = await customerFixture.registerNewUser({
      first_name: 'Jimmy',
      last_name: 'Neesham',
      trade_name: 'Jimmy cafe',
      channel: 'Small Grocery (0-25 sqm)',
      business: {
        cr_number: '1234567890',
        vat_number: '123456789012345',
      },
      address: {
        coordinates: {
          latitude: 21.58484893139352,
          longitude: 39.246520176529884,
        },
        country_code: 'SA',
        postal_code: '0',
        city: 'Jeddah',
        address_1: 'احمد بن عمر الخصاف',
        address_2: '7888',
        province: 'Makkah',
      },
      referral_code: '',
      trade_name_ar: 'جيمي',
    });

    expect(completeRegistration.status).toBe(200);
    expect(completeRegistration.data.customer.id).toBe(customerID);
    expect(completeRegistration.data.customer.status_id).toBe('level2');
  });

  it('should login the newly registered user', async () => {
    await authFixture.sendOTP('+966591234511');
    const verifyOTP = await authFixture.verifyOTP('+966591234511', '3546', device, headerDeviceID);
    expect(verifyOTP.status).toBe(200);
    expect(verifyOTP.data.customer.status.rank).toBe(3);
    expect(verifyOTP.data.customer.status_id).toBe('level2');
  });
});
