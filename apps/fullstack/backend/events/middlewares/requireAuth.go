package middlewares

/*
Package middlewares contém middlewares para o serviço de eventos, como autenticação e autorização.

Este arquivo implementa a validação de tokens JWT para proteger rotas.
*/

import (
	"net/http"
	"strings"

	"os"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt"
)
// Variável global que armazena a chave secreta JWT lida das variáveis de ambiente.
var jwtSecret = os.Getenv("JWT_SECRET")

// ValidateJWTToken analisa e valida um token JWT.
//
// Parâmetros:
//   tokenString (string): O token JWT a ser validado (sem o prefixo "Bearer ").
//
// Retorna:
//   jwt.MapClaims: As reivindicações (claims) do token se a validação for bem-sucedida.
//   error: Erro se a validação falhar (por exemplo, token expirado ou assinatura inválida).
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

// AuthenticationMiddleware é um middleware Gin que verifica se o
// cabeçalho Authorization está presente e se o token JWT é válido.
//
// Se o token for inválido ou ausente, a requisição é abortada com status 401 (Unauthorized).
//
// Parâmetros:
//   c (*gin.Context): O contexto da requisição Gin.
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
