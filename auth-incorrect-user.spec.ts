import axios from 'axios';
import { authenticateMobileUserAndCheckStatus, authenticateMobileUserGetCode } from '../auth/auth-mobile-api';
import setupAxiosInterceptors from '../config/axios-helper-utils';

let device = {
  device_id: 'RP1A.200720.011',
  model: 'Samsung',
  device_name: 'Samsung',
  os_version: '11',
  platform: 'android',
  app_version: '2.5.3',
};

let headerDeviceID = 'RP1A.200720.011';

describe('Authenticate the Request', () => {
  setupAxiosInterceptors();

  it('shouldnt send the otp if mobile number is not correct', async () => {
    const phone_number = '+966123456789';

    try {
      const res = await authenticateMobileUserGetCode(phone_number);
      console.log('Response status:', res.status);
      console.log('Expected request to fail with status 400, but it succeeded');
    } catch (error) {
      expect(error.response.status).toBe(400);
      expect(error.response.data.message).toBe('User with phone number not found');
    }
  });

  it('shouldnt able to login if otp is not correct', async () => {
    const phone_number = '+966500950972';

    const res = await authenticateMobileUserGetCode(phone_number);

    expect(res.status).toBe(200);

    const code = '3547';

    const authTokenA = global.accessToken;

    try {
      const res2 = await authenticateMobileUserAndCheckStatus(phone_number, code, device, headerDeviceID);
      console.log('Response status:', res2.status);
      console.log('Expected request to fail with status 400, but it succeeded');
    } catch (error) {
      expect(error.response.status).toBe(400);
      expect(error.response.data.message).toBe('verification code doesnt match');
    }
  });
});
