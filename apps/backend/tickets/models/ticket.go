package models

type Ticket struct {
    ID          uint    `gorm:"primaryKey" json:"id"`
    Sector      string  `json:"sector"`
    Type        string  `json:"type"`
    Price       float64 `json:"price"`
    Description string  `json:"description"`
    EventID     string  `json:"event_id"`
    UserID      string  `json:"user_id"`
}
