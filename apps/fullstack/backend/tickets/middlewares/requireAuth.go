// Arquivo: requireAuth.go
// Caminho: apps/fullstack/backend/tickets/middlewares/requireAuth.go
// Descrição: Contém funções de middleware para autenticação e validação de tokens JWT.

package middlewares

import(
	"net/http"
	"strings"

	"os"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt"
)

var jwtSecret = os.Getenv("JWT_SECRET")

// ValidateJWTToken analisa e valida um token JWT usando a chave secreta definida
// na variável de ambiente JWT_SECRET.
//
// Parâmetros:
//   tokenString: A string do token JWT a ser validada.
//
// Retorno:
//   jwt.MapClaims: As claims (conteúdo) do token se ele for válido.
//   error: Um erro se o token for inválido, expirado ou se houver falha na assinatura.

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