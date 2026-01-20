<?php

namespace App\Enums;

enum Category: string
{
    case FRONTEND = 'frontend';
    case BACKEND = 'backend';
    case DESIGN = 'design';
    case DEVOPS = 'devops';
    case TESTING = 'testing';
}

