(function () {
  'use strict';

  const STORAGE_KEY = 'swagger_access_token';

  function setTokenToSwagger(token) {
    if (window.ui && window.ui.preauthorizeApiKey) {
      window.ui.preauthorizeApiKey('access-token', token);

      setTimeout(() => {
        if (window.ui && window.ui.specActions) {
          const state = window.ui.getState();
          if (state && state.spec && state.spec.json) {
            window.ui.specActions.updateSpec(state.spec.json);
          }
        }

        const authBtn = document.querySelector('.btn.authorize');
        if (authBtn) {
          authBtn.classList.add('authorized');
          authBtn.setAttribute('aria-label', 'Authorization: active');
        }
      }, 300);
    }
  }

  function loadTokenFromStorage() {
    const savedToken = localStorage.getItem(STORAGE_KEY);
    if (savedToken) {
      setTokenToSwagger(savedToken);
    }
  }

  function initSwaggerAutoAuth() {
    if (!window.ui) {
      setTimeout(initSwaggerAutoAuth, 100);
      return;
    }

    // Load token from localStorage on init
    loadTokenFromStorage();

    const originalFetch = window.fetch;

    window.fetch = async function (...args) {
      const response = await originalFetch.apply(this, args);

      if (response.ok) {
        try {
          const clone = response.clone();
          const json = await clone.json();

          const url = args[0]?.url || args[0] || '';
          const isAuthEndpoint =
            typeof url === 'string' &&
            (url.includes('/auth/login') || url.includes('/auth/register'));

          if (isAuthEndpoint) {
            if (
              json &&
              json.success === true &&
              json.data &&
              json.data.accessToken
            ) {
              const token = json.data.accessToken;

              // Save token to localStorage
              localStorage.setItem(STORAGE_KEY, token);

              // Set token to Swagger
              setTokenToSwagger(token);
            }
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
