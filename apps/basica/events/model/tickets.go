package model

type Tickets struct {
	Sector      string  `validate:"required"`
	Type        string  `validate:"required"`
	Price       float64 `validate:"required,gt=0"`
	Description string
	Quantity    int `validate:"required,gt=0"`
}
