import json
import os
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail
from datetime import datetime

def lambda_handler(event, context):
    try:
        # Extrair dados do evento (SQS ou teste)
        if 'Records' in event:
            # Dados vindos do SQS
            sqs_record = event['Records'][0]
            body = json.loads(sqs_record['body'])
        
        else:
            # Dados vindos diretamente do evento (para testes)
            body = event
        
        # Extrair variáveis dos dados recebidos
        customer_id = body.get('customerId', 'N/A')
        amount = body.get('amount', 0)
        currency = body.get('currency', 'brl').upper()
        receipt_email = body.get('receiptEmail')
        
        # Validações básicas
        if not receipt_email:
            return {
                'statusCode': 400,
                'body': json.dumps({
                    'error': 'receiptEmail is required',
                    'message': 'Failed to send email - missing recipient'
                })
            }
        
        # Formatação dos dados
        formatted_amount = format_currency(amount, currency)

        
        # Construir o conteúdo do email
        subject = f"Confirmação de Pagamento - {formatted_amount}"
        html_content = build_email_template(
            customer_id=customer_id,
            amount=formatted_amount,
            currency=currency,
        )
        
        # Configurar o email
        message = Mail(
            from_email=os.environ.get('FROM_EMAIL', 'igor.oliveira@sou.inteli.edu.br'),
            to_emails=receipt_email,
            subject=subject,
            html_content=html_content
        )
        
        # Enviar email via SendGrid
        sg = SendGridAPIClient(os.environ.get('SENDGRID_API_KEY'))
        response = sg.send(message)
        
        print(f"Email sent successfully to {receipt_email}")
        print(f"SendGrid response status: {response.status_code}")
        
        return {
            'statusCode': 200,
            'body': json.dumps({
                'message': 'Email sent successfully',
                'recipient': receipt_email,
                'sendgrid_status': response.status_code,
                'amount': formatted_amount
            })
        }
        
    except json.JSONDecodeError as e:
        print(f"JSON parsing error: {str(e)}")
        return {
            'statusCode': 400,
            'body': json.dumps({
                'error': 'Invalid JSON format',
                'message': 'Failed to parse event data'
            })
        }
        
    except Exception as e:
        print(f"Error: {str(e)}")
        return {
            'statusCode': 500,
            'body': json.dumps({
                'error': str(e),
                'message': 'Failed to send email'
            })
        }

def format_currency(amount, currency):
    """Formatar valor monetário"""
    if currency == 'BRL':
        return f"R\$ {amount/100:,.2f}".replace(',', 'X').replace('.', ',').replace('X', '.')
    elif currency == 'USD':
        return f"$ {amount/100:,.2f}"
    else:
        return f"{amount/100:,.2f} {currency}"

def build_email_template(customer_id, amount, currency):
    """Construir template HTML do email"""
    return f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background-color: #4CAF50; color: white; padding: 20px; text-align: center; }}
            .content {{ padding: 20px; background-color: #f9f9f9; }}
            .amount {{ font-size: 24px; font-weight: bold; color: #4CAF50; }}
            .footer {{ padding: 20px; text-align: center; font-size: 12px; color: #666; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>✅ Pagamento Confirmado</h1>
            </div>
            <div class="content">
                <h2>Olá!</h2>
                <p>Seu pagamento foi processado com sucesso.</p>
                
                <h3>Detalhes da Transação:</h3>
                <ul>
                    <li><strong>Valor:</strong> <span class="amount">{amount}</span></li>
                    <li><strong>Moeda:</strong> {currency}</li>

                    <li><strong>ID do Cliente:</strong> {customer_id if customer_id != 'N/A' else 'Não informado'}</li>
                </ul>
                
                <p>Obrigado por escolher nossos serviços!</p>
            </div>
            <div class="footer">
                <p>Este é um email automático. Por favor, não responda.</p>
            </div>
        </div>
    </body>
    </html>
    """