from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('reports', '0002_alter_report_contact_alter_report_status'),
    ]

    operations = [
        migrations.AddField(
            model_name='report',
            name='attached_image',
            field=models.TextField(blank=True, null=True),
        ),
    ]
