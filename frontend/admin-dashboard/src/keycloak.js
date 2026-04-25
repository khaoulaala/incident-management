import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
  url: 'http://localhost:8080',
  realm: 'incident-realm',
  clientId: 'react-client'
});

export default keycloak;