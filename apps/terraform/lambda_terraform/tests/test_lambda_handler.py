import json 
import pytest
import sys
import os
from unittest.mock import patch, MagicMock

# Add the src directory to the Python path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'src'))

from lambda_function import lambda_handler

class TestLambdaHandler:
    def load_test_event(self, filename):
        """Load test data from a JSON file"""
        test_data_path = os.path.join(os.path.dirname(__file__), filename)
        with open(test_data_path, 'r') as f:
            return json.load(f)
        
    def create_sqs_event(self, body):
        """Create a mock SQS event with the given body, manipulating data in the way sqs transmits data"""
        return {
            "Records": [
                {
                    "messageId": "19dd0b57-b21e-4ac1-bd88-01bbb068cb78",
                    "receiptHandle": "MessageReceiptHandle",
                    "body": json.dumps(body),
                    "attributes": {
                        "ApproximateReceiveCount": "1",
                        "SentTimestamp": "1523232000000",
                        "SenderId": "123456789012",
                        "ApproximateFirstReceiveTimestamp": "1523232000001"
                    },
                    "messageAttributes": {},
                    "md5OfBody": "7b270e59b47ff90a553787216d55d91d",
                    "eventSource": "aws:sqs",
                    "eventSourceARN": "arn:aws:sqs:us-east-1:123456789012:send-tickets",
                    "awsRegion": "us-east-1"
                }
            ]
        }

    @patch('lambda_function.SendGridAPIClient')
    def test_single_record_processing(self, mock_sendgrid):
        """Test processing a single SQS record"""
        # Mock SendGrid response
        mock_response = MagicMock()
        mock_response.status_code = 202
        mock_sendgrid.return_value.send.return_value = mock_response

        # Load test data and create SQS event
        test_data = self.load_test_event('sqs.json')
        event = self.create_sqs_event(test_data)
    
        # Execute the Lambda function
        result = lambda_handler(event, {})

        # Verify the response
        assert result is not None
        assert 'statusCode' in result
        assert result['statusCode'] == 200
        assert 'message' in json.loads(result['body'])
        assert json.loads(result['body'])['message'] == 'Email sent successfully'

    @patch('lambda_function.SendGridAPIClient')
    def test_invalid_json(self, mock_sendgrid):
        """Test handling of invalid JSON in SQS message"""
        event = {
            "Records": [{
                "body": "invalid json data",
                "eventSource": "aws:sqs"
            }]
        }
        
        result = lambda_handler(event, {})
        
        assert result['statusCode'] == 400
        assert 'Invalid JSON format' in json.loads(result['body'])['error']

    @patch('lambda_function.SendGridAPIClient')
    def test_different_currency(self, mock_sendgrid):
        """Test handling of USD currency"""
        mock_response = MagicMock()
        mock_response.status_code = 202
        mock_sendgrid.return_value.send.return_value = mock_response

        test_data = {
            "customerId": 6969,
            "amount": 30035,
            "currency": "usd",
            "receiptEmail": "test@example.com"
        }
        event = self.create_sqs_event(test_data)
        
        result = lambda_handler(event, {})
        
        assert result['statusCode'] == 200
        response_body = json.loads(result['body'])
        assert '$ 300.35' in response_body['amount']

    @patch('lambda_function.SendGridAPIClient')
    def test_sendgrid_error(self, mock_sendgrid):
        """Test handling of SendGrid API error"""
        # Mock SendGrid to raise an exception
        mock_sendgrid.return_value.send.side_effect = Exception("SendGrid API Error")

        test_data = self.load_test_event('sqs.json')
        event = self.create_sqs_event(test_data)
        
        result = lambda_handler(event, {})
        
        assert result['statusCode'] == 500
        assert 'SendGrid API Error' in json.loads(result['body'])['error']
