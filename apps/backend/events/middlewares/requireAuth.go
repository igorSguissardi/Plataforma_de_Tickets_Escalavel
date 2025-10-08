package middlewares

/*
Package middlewares implementa middlewares HTTP para o microsserviço de eventos.

Este pacote contém funcionalidades de autenticação e autorização baseadas em JWT
(JSON Web Tokens), protegendo endpoints que requerem usuários autenticados.

Funcionalidades:
  - Validação de tokens JWT usando HMAC
  - Middleware de autenticação para rotas protegidas
  - Extração e verificação de claims do token

Configuração:
  Requer variável de ambiente JWT_SECRET definida com a chave secreta
  para validação de assinaturas dos tokens.
*/

import (
	"net/http"
	"strings"

	"os"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt"
)

// jwtSecret armazena a chave secreta utilizada para validar assinaturas JWT.
// É carregada da variável de ambiente JWT_SECRET na inicialização do pacote.
// Esta chave deve ser mantida em segredo e compartilhada com o serviço de autenticação.
var jwtSecret = os.Getenv("JWT_SECRET")

// ValidateJWTToken valida um token JWT e retorna seus claims se válido.
//
// Processo de validação:
//  1. Faz parsing do token string
//  2. Verifica se o método de assinatura é HMAC
//  3. Valida assinatura usando jwtSecret
//  4. Extrai e retorna claims se token for válido
//
// Parâmetros:
//   tokenString: Token JWT em formato string (sem prefixo "Bearer")
//
// Retorna:
//   jwt.MapClaims: Mapa contendo claims do token (user_id, email, exp, etc.)
//   error: Erro de parsing, assinatura inválida ou token expirado
//
// Erros possíveis:
//   - jwt.ErrSignatureInvalid: Assinatura não corresponde ou método incorreto
//   - Erros de parsing: Token malformado ou expirado
//
// Exemplo de uso:
//   claims, err := ValidateJWTToken("eyJhbGciOiJIUzI1NiIs...")
//   if err != nil {
//       // Token inválido
//   }
//   userID := claims["user_id"]
func ValidateJWTToken(tokenString string) (jwt.MapClaims, error) {
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, jwt.ErrSignatureInvalid
		}
		return []byte(jwtSecret), nil
	})
	if err != nil {
		return nil, err
	}
	if claims, ok := token.Claims.(jwt.MapClaims); ok && token.Valid {
		return claims, nil
	}
	return nil, jwt.ErrSignatureInvalid
}

func AuthenticationMiddleware(c *gin.Context) {
	authHeader := c.GetHeader("Authorization")
	if authHeader == "" {
		c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Authorization header is missing"})
		return
	}

	tokenString := strings.Split(authHeader, "Bearer ")[1]

	_, err := ValidateJWTToken(tokenString)

	if err != nil {
		c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	c.Next()
}
