import json
import os
import sys
import hcl2  # You'll need to install python-hcl2

# Add the src directory to the Python path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'src'))

from lambda_function import lambda_handler

def load_tfvars():
    """Load variables from terraform.tfvars file"""
    tfvars_path = os.path.join(os.path.dirname(__file__), '..', 'terraform.tfvars')
    try:
        with open(tfvars_path, 'r') as f:
            tfvars = hcl2.load(f)
            # Set environment variables
            os.environ['SENDGRID_API_KEY'] = tfvars['sendgrid_api_key']
            os.environ['FROM_EMAIL'] = tfvars['from_email']
    except FileNotFoundError:
        raise Exception("terraform.tfvars file not found")
    except KeyError as e:
        raise Exception(f"Missing required variable in tfvars: {e}")

def test_real_email_sending():
    """Integration test for actually sending an email"""
    # Load variables from tfvars
    load_tfvars()
    
    # Load test data
    with open('tests/sqs.json', 'r') as f:
        test_data = json.load(f)
    
    # Create SQS event structure
    event = {
        "Records": [{
            "body": json.dumps(test_data)
        }]
    }
    
    # Execute lambda function
    result = lambda_handler(event, {})
    
    # Verify the response
    assert result['statusCode'] == 200
    response_body = json.loads(result['body'])
    assert response_body['message'] == 'Email sent successfully'
    print(f"Email sent to: {response_body['recipient']}")