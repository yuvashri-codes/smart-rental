from django.db import migrations

def create_users(apps, schema_editor):
    from django.contrib.auth.models import User
    # Create superuser admin
    if not User.objects.filter(username='admin').exists():
        User.objects.create_superuser('admin', '', 'admin123')
    # Create standard user
    if not User.objects.filter(username='user').exists():
        User.objects.create_user('user', '', 'user123')

def remove_users(apps, schema_editor):
    from django.contrib.auth.models import User
    User.objects.filter(username__in=['admin', 'user']).delete()

class Migration(migrations.Migration):
    dependencies = [
        ('tracker', '0001_initial'),
    ]
    operations = [
        migrations.RunPython(create_users, remove_users),
    ]
