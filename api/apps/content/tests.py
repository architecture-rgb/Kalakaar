from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient

from .models import MediaAsset, Project


def localized(en="Title", hi="Title"):
    return {"en": en, "hi": hi}


def make_media(**kwargs):
    defaults = {
        "url": "https://example.com/image.jpg",
        "media_kind": "photo",
        "alt": localized("Alt text"),
        "source": "studio archive",
        "usage_rights": "studio owned",
    }
    defaults.update(kwargs)
    return MediaAsset.objects.create(**defaults)


def make_project(**kwargs):
    defaults = {
        "slug": "test-house",
        "title": localized("Test House"),
        "summary": localized("A test project."),
        "content_type": "residential",
        "project_status": "concept",
        "kalakaar_role": "concept_design",
        "publication_status": "published",
    }
    defaults.update(kwargs)
    return Project.objects.create(**defaults)


class ProjectAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_list_returns_only_published(self):
        make_project(slug="published-one")
        make_project(slug="draft-one", publication_status="draft")
        make_project(slug="archived-one", publication_status="archived")

        response = self.client.get("/api/v1/projects/")
        self.assertEqual(response.status_code, 200)
        slugs = [p["slug"] for p in response.json()["results"]]
        self.assertEqual(slugs, ["published-one"])

    def test_detail_shape_matches_contract(self):
        media = make_media()
        project = make_project(cover_image=media, featured=True)
        project.gallery.add(media)

        response = self.client.get(
            reverse("content:project-detail", kwargs={"slug": project.slug})
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        for key in (
            "id",
            "slug",
            "title",
            "summary",
            "content_type",
            "category",
            "project_status",
            "kalakaar_role",
            "location",
            "featured",
            "cover_image",
            "gallery",
            "publication_status",
        ):
            self.assertIn(key, data)
        self.assertEqual(data["title"], {"en": "Test House", "hi": "Title"})
        self.assertEqual(data["cover_image"]["media_kind"], "photo")
        self.assertEqual(len(data["gallery"]), 1)

    def test_draft_detail_not_found(self):
        project = make_project(publication_status="draft")
        response = self.client.get(
            reverse("content:project-detail", kwargs={"slug": project.slug})
        )
        self.assertEqual(response.status_code, 404)

    def test_ai_generated_cannot_be_photo(self):
        with self.assertRaises(Exception):
            make_media(
                media_kind="photo",
                is_ai_generated=True,
                url="https://example.com/ai.jpg",
            ).full_clean()
