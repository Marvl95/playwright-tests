const SIGNUP_ENDPOINT = '/api/auth/signup';

export class AuthApi {
  constructor(request) {
    this.request = request;
  }

  signup(user) {
    return this.request.post(SIGNUP_ENDPOINT, { data: user });
  }
}
