const jwt = require('jsonwebtoken');

function verificarJWT(token, secreto) {
  return jwt.verify(token, secreto, { algorithms: ['HS256'] });
}

module.exports = { verificarJWT };
