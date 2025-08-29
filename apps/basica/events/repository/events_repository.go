package repository

import (
	"context"
	"errors"
	"events/model"
	"fmt"
	"time"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/feature/dynamodb/attributevalue"
	"github.com/aws/aws-sdk-go-v2/service/dynamodb"
	"github.com/aws/aws-sdk-go-v2/service/dynamodb/types"
)

// EventRepository é responsável pelas operações de banco de dados para a entidade Event.
type EventRepository struct {
	dynamoClient *dynamodb.Client
}

// NewEventRepository cria uma nova instância de EventRepository.
func NewEventRepository(dynamo *dynamodb.Client) EventRepository {
	return EventRepository{
		dynamoClient: dynamo,
	}
}

// CreateDynamoEvent insere um novo evento no DynamoDB
func (ur *EventRepository) CreateEvent(event model.Event) (model.Event, string, error) {
	tableName := "events"

	item, err := attributevalue.MarshalMap(event)
	if err != nil {
		return model.Event{}, "", err
	}

	input := &dynamodb.PutItemInput{
		TableName: aws.String(tableName),
		Item:      item,
	}

	_, err = ur.dynamoClient.PutItem(context.TODO(), input)
	if err != nil {
		return model.Event{}, "", err
	}

	fmt.Println("Evento criado com sucesso!")
	idAttr, ok := item["Id"].(*types.AttributeValueMemberS)
	if !ok {
		return model.Event{}, "", err
	}
	return event, idAttr.Value, nil
}

// FindEventById busca um evento pelo seu ID no banco de dados.
func (er *EventRepository) FindEventById(id string) (model.Event, error) {
	resp, err := er.dynamoClient.GetItem(context.TODO(), &dynamodb.GetItemInput{
		TableName: aws.String("events"),
		Key: map[string]types.AttributeValue{
			"Id": &types.AttributeValueMemberS{Value: id},
		},
	})
	if err != nil {
		fmt.Println(err)
	}
	if resp.Item == nil {
		msg := " ID" + id + "não encontrado"
		return model.Event{}, errors.New(msg)
	}
	event := model.Event{}
	err = attributevalue.UnmarshalMap(resp.Item, &event)

	if err != nil {
		return model.Event{}, err
	}
	return event, nil
}

// FindEventByNameAndDate busca eventos por nome e data.
func (er *EventRepository) FindEventByNameAndDate(name string, date time.Time) ([]model.Event, error) {
	fmt.Println("opa")
	input := &dynamodb.QueryInput{
		TableName: aws.String("events"),
		IndexName: aws.String("Name-Event_Date-index"),
		KeyConditions: map[string]types.Condition{
			"Name": {
				ComparisonOperator: types.ComparisonOperatorEq,
				AttributeValueList: []types.AttributeValue{
					&types.AttributeValueMemberS{Value: name},
				},
			},
			"Event_Date": {
				ComparisonOperator: types.ComparisonOperatorEq,
				AttributeValueList: []types.AttributeValue{
					&types.AttributeValueMemberS{Value: date.Format(time.RFC3339)},
				},
			},
		},
	}

	resp, err := er.dynamoClient.Query(context.TODO(), input)
	if err != nil {
		return nil, err
	}

	var events []model.Event
	for _, item := range resp.Items {
		var event model.Event
		err := attributevalue.UnmarshalMap(item, &event)
		if err != nil {
			return nil, err
		}
		events = append(events, event)
	}
	return events, nil
}

// FindAllEvents retorna todos os eventos do banco de dados.
func (er *EventRepository) FindAllEvents() ([]model.Event, error) {
	cfg, err := config.LoadDefaultConfig(context.TODO())
	if err != nil {
		fmt.Println(err)
		return nil, fmt.Errorf("failed to load SDK configuration: %w", err)
	}

	svc := dynamodb.NewFromConfig(cfg)

	input := &dynamodb.ScanInput{
		TableName: aws.String("events"),
	}

	var allItems []model.Event
	paginator := dynamodb.NewScanPaginator(svc, input)

	for paginator.HasMorePages() {
		output, err := paginator.NextPage(context.TODO())
		if err != nil {
			fmt.Println(err)
			return nil, fmt.Errorf("failed to scan table: %w", err)
		}
		for _, item := range output.Items {
			var event model.Event
			err := attributevalue.UnmarshalMap(item, &event)
			if err != nil {
				fmt.Println(err)
				return nil, fmt.Errorf("failed to unmarshal item: %w", err)
			}
			allItems = append(allItems, event)
		}
	}
	fmt.Println(allItems)
	return allItems, nil
}

func (er *EventRepository) DeleteEvent(id string) error {
	input := &dynamodb.DeleteItemInput{
		TableName: aws.String("events"),
		Key: map[string]types.AttributeValue{
			"Id": &types.AttributeValueMemberS{Value: id},
		},
	}

	_, err := er.dynamoClient.DeleteItem(context.TODO(), input)
	if err != nil {
		return err
	}
	return nil
}
