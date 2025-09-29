# build.ps1
Write-Host "Building SendGrid Lambda Layer..."

# Create build directory
if (Test-Path "build") {
    Remove-Item -Recurse -Force "build"
}
New-Item -ItemType Directory -Path "build"

# Install dependencies
pip install -r requirements.txt -t build/python/

# Create zip file using PowerShell
Write-Host "Creating layer zip file..."
Compress-Archive -Path "build/python" -DestinationPath "sendgrid-layer.zip" -Force

Write-Host "Layer built successfully: sendgrid-layer.zip"