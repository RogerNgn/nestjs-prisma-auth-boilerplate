(function () {
  'use strict';

  const STORAGE_KEY = 'swagger_access_token';
  const AUTH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/refresh'];

  function updateSwaggerUI(isAuthorized) {
    if (!window.ui) return;

    setTimeout(
      () => {
        if (window.ui.specActions) {
          const state = window.ui.getState();
          if (state?.spec?.json) {
            window.ui.specActions.updateSpec(state.spec.json);
          }
        }

        const authBtn = document.querySelector('.btn.authorize');
        if (authBtn) {
          authBtn.classList.toggle('authorized', isAuthorized);
          authBtn.setAttribute(
            'aria-label',
            `Authorization: ${isAuthorized ? 'active' : 'not active'}`,
          );
        }
      },
      isAuthorized ? 300 : 100,
    );
  }

  function setTokenToSwagger(token) {
    if (window.ui?.preauthorizeApiKey) {
      window.ui.preauthorizeApiKey('access-token', token);
      updateSwaggerUI(true);
    }
  }

  function removeTokenFromSwagger() {
    if (!window.ui) return;

    if (window.ui.preauthorizeApiKey) {
      window.ui.preauthorizeApiKey('access-token', '');
    }
    if (window.ui.authActions) {
      window.ui.authActions.logout(['access-token']);
    }

    updateSwaggerUI(false);

    const authBadge = document.querySelector('.authorization__btn');
    if (authBadge) authBadge.classList.remove('authorized');

    const authModal = document.querySelector('.auth-container');
    if (authModal) {
      authModal.querySelectorAll('input').forEach((input) => {
        if (input.value) input.value = '';
      });
    }
  }

  function clearToken() {
    localStorage.removeItem(STORAGE_KEY);
    removeTokenFromSwagger();
  }

  function initSwaggerAutoAuth() {
    if (!window.ui) {
      setTimeout(initSwaggerAutoAuth, 100);
      return;
    }

    const savedToken = localStorage.getItem(STORAGE_KEY);
    if (savedToken) setTokenToSwagger(savedToken);

    const originalFetch = window.fetch;

    window.fetch = async function (...args) {
      const url = args[0]?.url || args[0] || '';
      const isLogout = typeof url === 'string' && url.includes('/auth/logout');
      const isAuth =
        typeof url === 'string' &&
        AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint));

      if (isLogout) clearToken();

      const response = await originalFetch.apply(this, args);

      if (response.ok && isAuth) {
        try {
          const json = await response.clone().json();
          if (json?.success && json?.data?.accessToken) {
            localStorage.setItem(STORAGE_KEY, json.data.accessToken);
            setTokenToSwagger(json.data.accessToken);
          }
        } catch (e) {
          console.error('❌ Error parsing response:', e);
        }
      }

      return response;
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSwaggerAutoAuth);
  } else {
    initSwaggerAutoAuth();
  }
})();
